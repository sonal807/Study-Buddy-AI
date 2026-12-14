
from rag import (
    chunk_pdf_text,
    generate_embedding,
    create_faiss_index,
    search_faiss_index
)


# ==========================================
# TEST 1: PDF TEXT CHUNKING
# ==========================================

sample_text = """
--- Page 1 ---
Artificial Intelligence is the study of intelligent machines.
Machine Learning is a subset of Artificial Intelligence.

--- Page 2 ---
Deep Learning is a subset of Machine Learning.
It uses neural networks to learn complex patterns.
"""

chunks = chunk_pdf_text(
    sample_text,
    chunk_size=60,
    overlap=10
)

print("\n========== CHUNKING TEST ==========")

print("Total Chunks:", len(chunks))

for chunk in chunks:
    print("\n--------------------")
    print("Chunk Index:", chunk["chunk_index"])
    print("Page Start:", chunk["page_start"])
    print("Page End:", chunk["page_end"])
    print("Content:", chunk["content"])


# ==========================================
# TEST 2: GEMINI EMBEDDING
# ==========================================

print("\n========== EMBEDDING TEST ==========")

try:
    test_text = (
        "Artificial Intelligence enables machines "
        "to perform intelligent tasks."
    )

    embedding = generate_embedding(
        test_text,
        task_type="RETRIEVAL_DOCUMENT"
    )

    print("Embedding generated successfully!")
    print("Vector Dimension:", len(embedding))
    print("First 5 Values:", embedding[:5])

except Exception as error:
    print("Embedding Test Failed:", error)
    raise


# ==========================================
# TEST 3: FAISS VECTOR SEARCH
# ==========================================

print("\n========== FAISS TEST ==========")

try:
    # Generate embeddings for all PDF chunks.
    chunk_embeddings = []

    for chunk in chunks:
        vector = generate_embedding(
            chunk["content"],
            task_type="RETRIEVAL_DOCUMENT"
        )

        chunk_embeddings.append(vector)

    print("Total Embeddings:", len(chunk_embeddings))

    # Create FAISS index.
    faiss_index = create_faiss_index(
        chunk_embeddings
    )

    print("FAISS Index Created Successfully!")
    print("Total Vectors in Index:", faiss_index.ntotal)

    # Generate embedding for user question.
    question = "What is Deep Learning?"

    query_embedding = generate_embedding(
        question,
        task_type="RETRIEVAL_QUERY"
    )

    # Search relevant chunks.
    search_results = search_faiss_index(
        faiss_index,
        query_embedding,
        top_k=3
    )

    print("\nUser Question:", question)
    print("\nRetrieved Results:")

    for result in search_results:
        chunk = chunks[result["index"]]

        print("\n--------------------")
        print("Chunk Index:", chunk["chunk_index"])
        print("Similarity Score:", round(result["similarity"], 4))
        print("Page Number:", chunk["page_start"])
        print("Content:", chunk["content"])

    print("\nFAISS Search Test Passed!")

except Exception as error:
    print("\nFAISS Test Failed:", error)
    raise
