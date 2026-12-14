import os
from pathlib import Path
from typing import List, Dict, Literal, Any

import faiss
import numpy as np

from dotenv import load_dotenv
from google import genai


# ==========================================
# 1. LOAD ENVIRONMENT VARIABLES
# ==========================================

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")


# ==========================================
# 2. GEMINI EMBEDDING CONFIGURATION
# ==========================================

EMBEDDING_MODEL = "gemini-embedding-001"
EMBEDDING_DIMENSION = 768

_gemini_client = None


def get_gemini_client():
    """Create and reuse the Gemini client."""

    global _gemini_client

    if _gemini_client is None:
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY not found in root .env file."
            )

        _gemini_client = genai.Client(api_key=api_key)

    return _gemini_client


# ==========================================
# 3. PDF TEXT CHUNKING
# ==========================================

def chunk_pdf_text(
    extracted_text: str,
    chunk_size: int = 1000,
    overlap: int = 200
) -> List[Dict]:
    """
    Split PDF text into smaller chunks while preserving page numbers.
    Expects page markers in the form: --- Page 1 ---
    """

    if not extracted_text or not extracted_text.strip():
        return []

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero.")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size.")

    pages = extracted_text.split("--- Page ")

    chunks = []
    chunk_index = 0

    for page in pages:
        if not page.strip():
            continue

        try:
            page_number_text, page_content = page.split("---", 1)
            page_number = int(page_number_text.strip())
        except (ValueError, IndexError):
            continue

        page_content = page_content.strip()

        if not page_content:
            continue

        start = 0

        while start < len(page_content):
            end = start + chunk_size
            chunk_content = page_content[start:end].strip()

            if chunk_content:
                chunks.append({
                    "chunk_index": chunk_index,
                    "content": chunk_content,
                    "page_start": page_number,
                    "page_end": page_number
                })
                chunk_index += 1

            if end >= len(page_content):
                break

            start = end - overlap

    return chunks


# ==========================================
# 4. GENERATE GEMINI TEXT EMBEDDINGS
# ==========================================

def generate_embedding(
    text: str,
    task_type: Literal[
        "RETRIEVAL_DOCUMENT",
        "RETRIEVAL_QUERY"
    ] = "RETRIEVAL_DOCUMENT"
) -> List[float]:
    """
    Generate a 768-dimensional Gemini embedding.

    RETRIEVAL_DOCUMENT: PDF text chunks.
    RETRIEVAL_QUERY: User questions.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    if task_type not in (
        "RETRIEVAL_DOCUMENT",
        "RETRIEVAL_QUERY"
    ):
        raise ValueError("Invalid embedding task type.")

    client = get_gemini_client()

    try:
        response = client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=text,
            config={
                "task_type": task_type,
                "output_dimensionality": EMBEDDING_DIMENSION
            }
        )

        if not response.embeddings:
            raise RuntimeError(
                "Gemini returned an empty embedding response."
            )

        embedding = response.embeddings[0].values

        if (
            not embedding
            or len(embedding) != EMBEDDING_DIMENSION
        ):
            raise RuntimeError(
                "Gemini returned an unexpected embedding dimension."
            )

        return list(embedding)

    except Exception as error:
        print("GEMINI EMBEDDING ERROR:", repr(error))
        raise RuntimeError(
            "Could not generate text embedding. Please try again."
        ) from error


# ==========================================
# 5. CREATE FAISS VECTOR INDEX
# ==========================================

def create_faiss_index(
    embeddings: List[List[float]]
):
    """
    Create a FAISS index using cosine similarity.

    Embeddings are normalized before adding them to the index.
    """

    if not embeddings:
        raise ValueError("No embeddings provided.")

    vectors = np.asarray(embeddings, dtype=np.float32)

    if vectors.ndim != 2:
        raise ValueError(
            "Embeddings must be a 2D list of vectors."
        )

    if vectors.shape[1] != EMBEDDING_DIMENSION:
        raise ValueError(
            f"Expected {EMBEDDING_DIMENSION}-dimensional embeddings."
        )

    if not np.isfinite(vectors).all():
        raise ValueError(
            "Embeddings contain invalid numeric values."
        )

    # A zero vector cannot be meaningfully normalized for cosine search.
    if np.any(np.linalg.norm(vectors, axis=1) == 0):
        raise ValueError("Embeddings must not contain zero vectors.")

    vectors = np.ascontiguousarray(vectors)
    faiss.normalize_L2(vectors)

    # Inner product on normalized vectors equals cosine similarity.
    index = faiss.IndexFlatIP(EMBEDDING_DIMENSION)
    index.add(vectors)

    return index


# ==========================================
# 6. SEARCH A FAISS VECTOR INDEX
# ==========================================

def search_faiss_index(
    index,
    query_embedding: List[float],
    top_k: int = 5
) -> List[Dict]:
    """
    Search FAISS for the most relevant vectors.
    Returns vector positions and cosine similarity scores.
    """

    if index is None or index.ntotal == 0:
        raise ValueError("FAISS index is empty.")

    if top_k <= 0:
        raise ValueError("top_k must be greater than zero.")

    query_vector = np.asarray(
        [query_embedding],
        dtype=np.float32
    )

    if query_vector.shape != (1, EMBEDDING_DIMENSION):
        raise ValueError(
            f"Query embedding must have {EMBEDDING_DIMENSION} dimensions."
        )

    if not np.isfinite(query_vector).all():
        raise ValueError(
            "Query embedding contains invalid numeric values."
        )

    if np.linalg.norm(query_vector) == 0:
        raise ValueError("Query embedding must not be a zero vector.")

    query_vector = np.ascontiguousarray(query_vector)
    faiss.normalize_L2(query_vector)

    result_count = min(top_k, index.ntotal)
    similarities, indices = index.search(query_vector, result_count)

    results = []

    for similarity, vector_index in zip(
        similarities[0],
        indices[0]
    ):
        if vector_index == -1:
            continue

        results.append({
            "index": int(vector_index),
            "similarity": float(similarity)
        })

    return results


# ==========================================
# 7. RETRIEVE MATCHING CHUNKS FROM DB ROWS
# ==========================================

def search_document_chunks(
    chunk_rows: List[Dict[str, Any]],
    query_embedding: List[float],
    top_k: int = 5
) -> List[Dict[str, Any]]:
    """
    Build a temporary FAISS index from a document's Supabase
    document_chunks rows, search it, and return the matching
    chunk text plus page metadata and similarity score.

    IMPORTANT:
    Pass rows for one authorized document only. The API route
    must enforce document ownership before calling this helper.
    """

    if not chunk_rows:
        raise ValueError("No saved chunks were provided for this document.")

    # Keep a stable mapping between FAISS vector positions and DB rows.
    ordered_rows = sorted(
        chunk_rows,
        key=lambda row: int(row.get("chunk_index", 0))
    )

    valid_rows = []
    embeddings = []

    for row in ordered_rows:
        embedding = row.get("embedding")

        # Supabase JSONB normally returns a Python list.
        # Handle a JSON-encoded string defensively if one is returned.
        if isinstance(embedding, str):
            import json
            try:
                embedding = json.loads(embedding)
            except json.JSONDecodeError:
                continue

        if not isinstance(embedding, (list, tuple)):
            continue

        if len(embedding) != EMBEDDING_DIMENSION:
            continue

        try:
            vector = [float(value) for value in embedding]
        except (TypeError, ValueError):
            continue

        if not np.isfinite(np.asarray(vector, dtype=np.float32)).all():
            continue

        if np.linalg.norm(np.asarray(vector, dtype=np.float32)) == 0:
            continue

        embeddings.append(vector)
        valid_rows.append(row)

    if not embeddings:
        raise ValueError(
            "No valid saved embeddings were found for this document."
        )

    index = create_faiss_index(embeddings)
    matches = search_faiss_index(
        index=index,
        query_embedding=query_embedding,
        top_k=top_k
    )

    retrieved_chunks = []

    for match in matches:
        row = valid_rows[match["index"]]

        retrieved_chunks.append({
            "chunk_index": row.get("chunk_index"),
            "content": row.get("content", ""),
            "page_start": row.get("page_start"),
            "page_end": row.get("page_end"),
            "similarity": match["similarity"]
        })

    return retrieved_chunks
