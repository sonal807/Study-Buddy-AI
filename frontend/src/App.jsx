
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";
import "./Dashboard.css";
import "./Upload.css";
import "./Quiz.css";
import "./Flashcard.css";
import "./LearningSpace.css";
import "./PersonalNotes.css";
import Auth from "./Auth";
import ResetPassword from "./ResetPassword";
import { supabase } from "./supabase";
import { apiUrl } from "./api";

const features = [
  {
    number: "01",
    icon: "↗",
    title: "Smart PDF Summaries",
    description:
      "Turn lengthy study material into clear, structured notes that are easier to understand and revise.",
    tag: "READ LESS, LEARN MORE",
  },
  {
    number: "02",
    icon: "✳",
    title: "Ask your documents",
    description:
      "Have a conversation with your PDFs. Get answers grounded in your own study material.",
    tag: "YOUR PERSONAL AI TUTOR",
  },
  {
    number: "03",
    icon: "▤",
    title: "Practice with quizzes",
    description:
      "Test your understanding with AI-generated questions based on what you are learning.",
    tag: "LEARN BY PRACTICING",
  },
  {
    number: "04",
    icon: "▧",
    title: "Revision flashcards",
    description:
      "Remember important concepts with simple flashcards made from your study notes.",
    tag: "REVISE SMARTER",
  },
];

function Dashboard({ user }) {
  const [activeView, setActiveView] = useState("dashboard");
  const [pendingSidebarTarget, setPendingSidebarTarget] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadResult, setUploadResult] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState("");
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const fileInputRef = useRef(null);
  const [selectedSummaryDocument, setSelectedSummaryDocument] = useState("");
  const [summaryType, setSummaryType] = useState("short");
  const [summaryLanguage, setSummaryLanguage] = useState("english");
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");
  const [currentSummary, setCurrentSummary] = useState(null);
  const [savedSummaries, setSavedSummaries] = useState([]);
  const [summariesLoading, setSummariesLoading] = useState(true);
  const [selectedChatDocument, setSelectedChatDocument] = useState("");
  const [chatLanguage, setChatLanguage] = useState("english");
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const chatEndRef = useRef(null);

  // AI Quiz state
  const [selectedQuizDocument, setSelectedQuizDocument] = useState("");
  const [quizQuestionCount, setQuizQuestionCount] = useState("5");
  const [quizDifficulty, setQuizDifficulty] = useState("mixed");
  const [quizLanguage, setQuizLanguage] = useState("english");
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizError, setQuizError] = useState("");
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizResult, setQuizResult] = useState(null);

  // Saved flashcards
  const [selectedFlashcardDocument, setSelectedFlashcardDocument] = useState("");
  const [flashcardCount, setFlashcardCount] = useState("10");
  const [flashcardLanguage, setFlashcardLanguage] = useState("english");
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [generatingFlashcards, setGeneratingFlashcards] = useState(false);
  const [flashcardsError, setFlashcardsError] = useState("");
  const [savedFlashcardSets, setSavedFlashcardSets] = useState([]);
  const [activeFlashcardSet, setActiveFlashcardSet] = useState(null);
  const [flippedFlashcards, setFlippedFlashcards] = useState({});
  const [deletingFlashcardId, setDeletingFlashcardId] = useState(null);

  // Personal Notes
  const [personalNotes, setPersonalNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [overviewCountsLoading, setOverviewCountsLoading] = useState(true);
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [notesMessage, setNotesMessage] = useState("");
  const [notesWorkspaceOpen, setNotesWorkspaceOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [deletingNoteId, setDeletingNoteId] = useState(null);

  // Learning Progress
  const [learningProgress, setLearningProgress] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState("");
  const [progressWorkspaceOpen, setProgressWorkspaceOpen] = useState(false);

  // When a sidebar section is selected from Learning Space, return to the
  // dashboard and then scroll to the requested section after it renders.
  useEffect(() => {
    if (activeView !== "dashboard" || !pendingSidebarTarget) return;

    window.document
      .getElementById(pendingSidebarTarget)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activeView, pendingSidebarTarget]);

  // PDF Bookmarks
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarksLoading, setBookmarksLoading] = useState(false);
  const [bookmarksError, setBookmarksError] = useState("");
  const [bookmarksMessage, setBookmarksMessage] = useState("");
  const [bookmarksWorkspaceOpen, setBookmarksWorkspaceOpen] = useState(false);
  const [bookmarkType, setBookmarkType] = useState("pdf_page");
  const [bookmarkDocumentId, setBookmarkDocumentId] = useState("");
  const [bookmarkTitle, setBookmarkTitle] = useState("");
  const [bookmarkContent, setBookmarkContent] = useState("");
  const [bookmarkPageNumber, setBookmarkPageNumber] = useState("");
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [deletingBookmarkId, setDeletingBookmarkId] = useState(null);
  const [savingChatBookmarkId, setSavingChatBookmarkId] = useState(null);
  const [savedChatBookmarkIds, setSavedChatBookmarkIds] = useState([]);
  const [activePdfViewer, setActivePdfViewer] = useState(null);
  const [pdfViewerPage, setPdfViewerPage] = useState(1);
  const [pdfViewerText, setPdfViewerText] = useState("");
  const [pdfViewerTextTitle, setPdfViewerTextTitle] = useState("");
  const [pdfViewerSaving, setPdfViewerSaving] = useState(false);

  const getBookmarksAccessToken = async () => {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) throw new Error("Your session has expired. Please log in again.");
    return accessToken;
  };

  const loadBookmarks = async () => {
    setBookmarksLoading(true);
    setBookmarksError("");
    try {
      const accessToken = await getBookmarksAccessToken();
      const response = await fetch(apiUrl("/bookmarks"), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not load bookmarks.");
      setBookmarks(Array.isArray(result.bookmarks) ? result.bookmarks : []);
    } catch (error) {
      setBookmarksError(error.message || "Could not load bookmarks.");
    } finally {
      setBookmarksLoading(false);
    }
  };

  const openBookmarks = () => {
    setBookmarksWorkspaceOpen(true);
    setBookmarkDocumentId((current) => current || selectedChatDocument || documents[0]?.id || "");
    loadBookmarks();
    window.setTimeout(() => {
      window.document.getElementById("bookmarks-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const savePdfBookmark = async (event) => {
    event.preventDefault();
    setBookmarksError("");
    setBookmarksMessage("");
    if (!bookmarkDocumentId) return setBookmarksError("Please select a PDF first.");
    if (!bookmarkTitle.trim()) return setBookmarksError("Please enter a bookmark title.");
    if (bookmarkType === "pdf_page" && (!bookmarkPageNumber || Number(bookmarkPageNumber) < 1)) {
      return setBookmarksError("Enter a valid PDF page number.");
    }
    if (bookmarkType === "pdf_text" && !bookmarkContent.trim()) {
      return setBookmarksError("Paste the selected PDF text to save it.");
    }

    setSavingBookmark(true);
    try {
      const accessToken = await getBookmarksAccessToken();
      const response = await fetch(apiUrl("/bookmarks"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          document_id: bookmarkDocumentId,
          bookmark_type: bookmarkType,
          title: bookmarkTitle.trim(),
          content: bookmarkType === "pdf_text" ? bookmarkContent.trim() : "",
          page_number: bookmarkPageNumber ? Number(bookmarkPageNumber) : null,
          citations: [],
          verification_id: null,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not save this bookmark.");
      setBookmarksMessage("Bookmark saved successfully.");
      setBookmarkTitle("");
      setBookmarkContent("");
      setBookmarkPageNumber("");
      await loadBookmarks();
    } catch (error) {
      setBookmarksError(error.message || "Could not save this bookmark.");
    } finally {
      setSavingBookmark(false);
    }
  };

  const saveChatAnswerBookmark = async (message, messageKey) => {
    setBookmarksError("");
    if (!message.bookmarkVerificationId) {
      setChatError("This answer does not have a valid PDF verification ID. Ask the question again and retry.");
      return;
    }
    setSavingChatBookmarkId(messageKey);
    try {
      const accessToken = await getBookmarksAccessToken();
      const response = await fetch(apiUrl("/bookmarks"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          document_id: message.documentId || selectedChatDocument,
          bookmark_type: "chat_answer",
          title: (message.question || "PDF Chat Answer").slice(0, 300),
          content: "",
          page_number: null,
          citations: [],
          verification_id: message.bookmarkVerificationId,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not save this chat answer.");
      setSavedChatBookmarkIds((current) => [...current, messageKey]);
      setBookmarksMessage("Chat answer bookmarked successfully.");
      await loadBookmarks();
    } catch (error) {
      setChatError(error.message || "Could not save this chat answer.");
    } finally {
      setSavingChatBookmarkId(null);
    }
  };

  const deleteBookmark = async (bookmark) => {
    if (!window.confirm("Delete this bookmark? This cannot be undone.")) return;
    setDeletingBookmarkId(bookmark.id);
    setBookmarksError("");
    try {
      const accessToken = await getBookmarksAccessToken();
      const response = await fetch(apiUrl(`/bookmarks/${encodeURIComponent(bookmark.id)}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not delete this bookmark.");
      setBookmarks((current) => current.filter((item) => item.id !== bookmark.id));
      setBookmarksMessage("Bookmark deleted.");
    } catch (error) {
      setBookmarksError(error.message || "Could not delete this bookmark.");
    } finally {
      setDeletingBookmarkId(null);
    }
  };

  const loadLearningProgress = async () => {
    setProgressLoading(true);
    setProgressError("");
    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(apiUrl("/learning-progress"), {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not load your learning progress.");
      }
      if (result.status !== "success" || !result.stats) {
        throw new Error("The learning progress response was incomplete.");
      }
      setLearningProgress(result);
    } catch (error) {
      setProgressError(error.message || "Could not load your learning progress.");
    } finally {
      setProgressLoading(false);
    }
  };

  const openLearningProgress = () => {
    setProgressWorkspaceOpen(true);
    loadLearningProgress();
    window.setTimeout(() => {
      window.document.getElementById("learning-progress-workspace")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  const loadDocuments = async () => {
    setDocumentsLoading(true);
    setDocumentsError("");

    const { data, error } = await supabase
      .from("documents")
      .select("id, filename, storage_path, file_size, total_pages, created_at, processing_status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setDocumentsError(error.message);
      setDocuments([]);
    } else {
      const loadedDocuments = data || [];
      setDocuments(loadedDocuments);
      setSelectedChatDocument((current) =>
        current || loadedDocuments[0]?.id || ""
      );
    }

    setDocumentsLoading(false);
  };

  const loadSummaries = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("summaries")
        .select("id, document_id, summary_type, language, content, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Could not load summaries:", error.message);
        setSavedSummaries([]);
      } else {
        setSavedSummaries(data || []);
      }
    } catch (error) {
      console.error("Unexpected error while loading summaries:", error);
      setSavedSummaries([]);
    } finally {
      setSummariesLoading(false);
    }
  }, [user.id]);

  const generateSummary = async (event) => {
    event.preventDefault();
    setSummaryError("");
    setCurrentSummary(null);

    if (!selectedSummaryDocument) {
      setSummaryError("Please select a PDF from your library first.");
      return;
    }

    setGeneratingSummary(true);
    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(apiUrl("/generate-summary"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          document_id: selectedSummaryDocument,
          summary_type: summaryType,
          language: summaryLanguage,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not generate the summary.");
      }

      setCurrentSummary(result.summary);
      await loadSummaries();
    } catch (error) {
      setSummaryError(error.message || "Something went wrong. Please try again.");
    } finally {
      setGeneratingSummary(false);
    }
  };

  const showSummaryTool = () => {
    document.getElementById("summary")?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    let isMounted = true;

    const fetchDocuments = async () => {
      const { data, error } = await supabase
        .from("documents")
        .select("id, filename, storage_path, file_size, total_pages, created_at, processing_status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        setDocumentsError(error.message);
        setDocuments([]);
      } else {
        const loadedDocuments = data || [];
        setDocuments(loadedDocuments);
        setSelectedChatDocument((current) =>
          current || loadedDocuments[0]?.id || ""
        );
        setSelectedFlashcardDocument((current) =>
          current || loadedDocuments[0]?.id || ""
        );
        setDocumentsError("");
      }

      setDocumentsLoading(false);
    };

    fetchDocuments();

    return () => {
      isMounted = false;
    };
  }, [user.id]);

  useEffect(() => {
    let isMounted = true;

    const fetchSummaries = async () => {
      try {
        const { data, error } = await supabase
          .from("summaries")
          .select("id, document_id, summary_type, language, content, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!isMounted) return;

        if (error) {
          console.error("Could not load summaries:", error.message);
          setSavedSummaries([]);
        } else {
          setSavedSummaries(data || []);
        }
      } catch (error) {
        if (!isMounted) return;
        console.error("Unexpected error while loading summaries:", error);
        setSavedSummaries([]);
      } finally {
        if (isMounted) {
          setSummariesLoading(false);
        }
      }
    };

    fetchSummaries();

    return () => {
      isMounted = false;
    };
  }, [user.id]);

  const openDocument = async (pdfDocument, initialPage = 1) => {
    const { data, error } = await supabase.storage
      .from("study-pdfs")
      .download(pdfDocument.storage_path);

    if (error || !data) {
      alert("Could not open this PDF: " + (error?.message || "File unavailable."));
      return;
    }

    if (activePdfViewer?.objectUrl) URL.revokeObjectURL(activePdfViewer.objectUrl);
    const objectUrl = URL.createObjectURL(data);
    const totalPages = pdfDocument.total_pages || 1;
    const requestedPage = Number(initialPage) || 1;
    const pageToOpen = Math.min(Math.max(1, requestedPage), totalPages);
    setPdfViewerPage(pageToOpen);
    setPdfViewerText("");
    setPdfViewerTextTitle("");
    setActivePdfViewer({
      id: pdfDocument.id,
      filename: pdfDocument.filename,
      totalPages,
      objectUrl,
    });
  };

  const openPageBookmark = async (bookmark) => {
    const sourceDocument = documents.find(
      (document) => document.id === bookmark.document_id
    );

    if (!sourceDocument) {
      setBookmarksError(
        "The original PDF could not be found in My Documents. Refresh your documents and try again."
      );
      return;
    }

    await openDocument(sourceDocument, bookmark.page_number || 1);
  };

  const closePdfViewer = () => {
    if (activePdfViewer?.objectUrl) URL.revokeObjectURL(activePdfViewer.objectUrl);
    setActivePdfViewer(null);
    setPdfViewerText("");
    setPdfViewerTextTitle("");
  };

  const savePdfViewerBookmark = async (type) => {
    if (!activePdfViewer) return;
    const isText = type === "pdf_text";
    if (isText && !pdfViewerText.trim()) {
      setBookmarksError("Copy important text from the PDF and paste it into the text box first.");
      return;
    }
    setPdfViewerSaving(true);
    setBookmarksError("");
    setBookmarksMessage("");
    try {
      const accessToken = await getBookmarksAccessToken();
      const response = await fetch(apiUrl("/bookmarks"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          document_id: activePdfViewer.id,
          bookmark_type: type,
          title: isText
            ? (pdfViewerTextTitle.trim() || `Important text - Page ${pdfViewerPage}`)
            : `${activePdfViewer.filename} - Page ${pdfViewerPage}`,
          content: isText ? pdfViewerText.trim() : "",
          page_number: pdfViewerPage,
          citations: [],
          verification_id: null,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not save this bookmark.");
      setBookmarksMessage(isText ? "Selected text bookmark saved." : "PDF page bookmarked.");
      if (isText) {
        setPdfViewerText("");
        setPdfViewerTextTitle("");
      }
      await loadBookmarks();
    } catch (error) {
      setBookmarksError(error.message || "Could not save this bookmark.");
    } finally {
      setPdfViewerSaving(false);
    }
  };

  const deleteDocument = async (document) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${document.filename}"?`
    );

    if (!confirmed) return;

    setDeletingDocumentId(document.id);

    try {
      const { error: storageError } = await supabase.storage
        .from("study-pdfs")
        .remove([document.storage_path]);

      if (storageError) throw storageError;

      const { error: databaseError } = await supabase
        .from("documents")
        .delete()
        .eq("id", document.id)
        .eq("user_id", user.id);

      if (databaseError) {
        throw new Error(
          `The PDF file was removed from Storage, but its record could not be deleted: ${databaseError.message}`
        );
      }

      setDocuments((current) => current.filter((item) => item.id !== document.id));
    } catch (error) {
      alert("Could not completely delete this PDF: " + error.message);
      await loadDocuments();
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const sendChatQuestion = async (mode = "pdf", questionOverride = "") => {
    const question = (questionOverride || chatQuestion).trim();
    if (!question) return;
    if (!selectedChatDocument) {
      setChatError("Please select a PDF from My PDFs first.");
      return;
    }

    setChatError("");
    setChatLoading(true);
    if (mode === "pdf") {
      setChatMessages((current) => [
        ...current,
        { role: "user", content: question },
      ]);
      setChatQuestion("");
    }

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(apiUrl("/chat-with-pdf"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          document_id: selectedChatDocument,
          question,
          mode,
          language: chatLanguage,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not get an answer from Study Buddy.");
      }

      if (mode === "pdf") {
        setChatMessages((current) => [
          ...current,
          {
            role: "assistant",
            mode: "pdf",
            answer: result.answer,
            citations: result.citations || [],
            pdfAnswerFound: result.pdf_answer_found,
            offerExternal: Boolean(result.offer_external_search),
            bookmarkVerificationId: result.bookmark_verification_id || null,
            documentId: selectedChatDocument,
            question,
          },
        ]);
      } else {
        setChatMessages((current) => [
          ...current,
          {
            role: "assistant",
            mode: "external",
            answer: result.answer,
            sources: result.sources || [],
            grounded: Boolean(result.grounded),
            question,
          },
        ]);
      }
    } catch (error) {
      setChatError(error.message || "Something went wrong. Please try again.");
      if (mode === "pdf") {
        setChatMessages((current) => current.filter((item, index) =>
          !(item.role === "user" && index === current.length - 1 && item.content === question)
        ));
        setChatQuestion(question);
      }
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (event) => {
    event.preventDefault();
    sendChatQuestion("pdf");
  };

  const openChatTool = () => {
    document.getElementById("chat-with-pdf")?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatMessages, chatLoading]);

  const fullName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Learner";

  const firstName = fullName.split(" ")[0];

  const openQuizTool = () => {
    document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth" });
  };

  const generateQuiz = async (event) => {
    event.preventDefault();
    setQuizError("");
    setQuizResult(null);
    setActiveQuiz(null);

    if (!selectedQuizDocument) {
      setQuizError("Please select a PDF from your library first.");
      return;
    }

    const selectedDocument = documents.find(
      (item) => item.id === selectedQuizDocument
    );
    if (!selectedDocument) {
      setQuizError("The selected PDF could not be found. Refresh your library and try again.");
      return;
    }
    if (selectedDocument.processing_status !== "ready") {
      setQuizError("This PDF is not ready yet. Please wait for processing to finish.");
      return;
    }

    setGeneratingQuiz(true);
    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(apiUrl("/generate-quiz"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          document_id: selectedQuizDocument,
          question_count: Number(quizQuestionCount),
          difficulty: quizDifficulty,
          language: quizLanguage,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not generate the quiz.");
      }
      if (!result.quiz?.id || !Array.isArray(result.quiz.questions)) {
        throw new Error("The quiz response was incomplete. Please try again.");
      }

      setActiveQuiz(result.quiz);
      setQuizAnswers(Array(result.quiz.questions.length).fill(-1));
      setQuizResult(null);
    } catch (error) {
      setQuizError(error.message || "Something went wrong while generating the quiz.");
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const submitQuiz = async () => {
    if (!activeQuiz?.id) return;

    setQuizError("");
    setQuizSubmitting(true);
    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(apiUrl("/submit-quiz"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          quiz_id: activeQuiz.id,
          answers: quizAnswers,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not submit the quiz.");
      }
      if (!result.result?.results) {
        throw new Error("The quiz result was incomplete. Please try again.");
      }

      setQuizResult(result.result);
      setActiveQuiz(null);
    } catch (error) {
      setQuizError(error.message || "Something went wrong while submitting the quiz.");
    } finally {
      setQuizSubmitting(false);
    }
  };

  const startNewQuiz = () => {
    setActiveQuiz(null);
    setQuizResult(null);
    setQuizAnswers([]);
    setQuizError("");
  };

  const getFlashcardAccessToken = useCallback(async () => {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) {
      throw new Error("Your session has expired. Please log in again.");
    }
    return accessToken;
  }, []);

  const loadFlashcardSets = useCallback(async () => {
    // Do not set loading/error state synchronously here: this function is also
    // called by the initial useEffect. Initial loading is already true in state.
    try {
      const accessToken = await getFlashcardAccessToken();
      const response = await fetch(apiUrl("/flashcards"), {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not load saved flashcards.");
      setSavedFlashcardSets(Array.isArray(result.flashcard_sets) ? result.flashcard_sets : []);
    } catch (error) {
      setFlashcardsError(error.message || "Could not load saved flashcards.");
      setSavedFlashcardSets([]);
    } finally {
      setFlashcardsLoading(false);
    }
  }, [getFlashcardAccessToken]);

  // Prevent duplicate automatic requests when the Flashcards section remains visible.
  const flashcardsAutoLoadStartedRef = useRef(false);

  // Also load saved sets when the user reaches Flashcards by scrolling the dashboard.
  useEffect(() => {
    const flashcardsSection = document.getElementById("flashcards");
    if (!flashcardsSection || activeView !== "dashboard") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !flashcardsAutoLoadStartedRef.current) {
          flashcardsAutoLoadStartedRef.current = true;
          setFlashcardsError("");
          setFlashcardsLoading(true);
          loadFlashcardSets();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(flashcardsSection);
    return () => observer.disconnect();
  }, [activeView, loadFlashcardSets]);

  // Load saved sets when the user opens the Flashcards workspace.
  // Keeping this out of useEffect avoids synchronous state-update lint warnings.
  const openFlashcardsTool = () => {
    flashcardsAutoLoadStartedRef.current = true;
    setFlashcardsError("");
    setFlashcardsLoading(true);
    loadFlashcardSets();
    document.getElementById("flashcards")?.scrollIntoView({ behavior: "smooth" });
  };

  const generateFlashcards = async (event) => {
    event.preventDefault();
    setFlashcardsError("");
    setActiveFlashcardSet(null);
    if (!selectedFlashcardDocument) {
      setFlashcardsError("Please select a PDF from your library first.");
      return;
    }
    const selectedDocument = documents.find((item) => item.id === selectedFlashcardDocument);
    if (!selectedDocument) {
      setFlashcardsError("The selected PDF could not be found. Refresh your library and try again.");
      return;
    }
    if (selectedDocument.processing_status !== "ready") {
      setFlashcardsError("This PDF is not ready yet. Please wait for processing to finish.");
      return;
    }

    setGeneratingFlashcards(true);
    try {
      const accessToken = await getFlashcardAccessToken();
      const response = await fetch(apiUrl("/generate-flashcards"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          document_id: selectedFlashcardDocument,
          card_count: Number(flashcardCount),
          language: flashcardLanguage,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not generate flashcards.");
      const newSet = result.flashcard_set;
      if (!newSet?.id || !Array.isArray(newSet.cards)) {
        throw new Error("The flashcard response was incomplete. Please try again.");
      }
      setActiveFlashcardSet(newSet);
      setFlippedFlashcards({});
      await loadFlashcardSets();
    } catch (error) {
      setFlashcardsError(error.message || "Something went wrong while generating flashcards.");
    } finally {
      setGeneratingFlashcards(false);
    }
  };

  const viewFlashcardSet = (flashcardSet) => {
    setActiveFlashcardSet(flashcardSet);
    setFlippedFlashcards({});
    setFlashcardsError("");
  };

  const deleteFlashcardSet = async (flashcardSet) => {
    if (!window.confirm(`Permanently delete "${flashcardSet.title || "this flashcard set"}"?`)) return;
    setDeletingFlashcardId(flashcardSet.id);
    setFlashcardsError("");
    try {
      const accessToken = await getFlashcardAccessToken();
      const response = await fetch(apiUrl(`/flashcards/${encodeURIComponent(flashcardSet.id)}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Could not delete this flashcard set.");
      setSavedFlashcardSets((current) => current.filter((item) => item.id !== flashcardSet.id));
      if (activeFlashcardSet?.id === flashcardSet.id) setActiveFlashcardSet(null);
    } catch (error) {
      setFlashcardsError(error.message || "Could not delete this flashcard set.");
    } finally {
      setDeletingFlashcardId(null);
    }
  };

  const getPersonalNotesAccessToken = async () => {
    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) {
      throw new Error("Your session has expired. Please log in again.");
    }
    return accessToken;
  };

  const loadPersonalNotes = async () => {
    setNotesLoading(true);
    setNotesError("");
    setNotesMessage("");
    try {
      const accessToken = await getPersonalNotesAccessToken();
      const response = await fetch(apiUrl("/notes"), {
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not load your personal notes.");
      }
      setPersonalNotes(Array.isArray(result.notes) ? result.notes : []);
    } catch (error) {
      setNotesError(error.message || "Could not load your personal notes.");
    } finally {
      setNotesLoading(false);
    }
  };

  const openPersonalNotes = () => {
    setNotesWorkspaceOpen(true);
    setEditingNoteId(null);
    setNoteTitle("");
    setNoteContent("");
    loadPersonalNotes();
    window.setTimeout(() => {
      window.document.getElementById("personal-notes-workspace")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  };

  const startEditingNote = (note) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title || "");
    setNoteContent(note.content || "");
    setNotesMessage("");
    setNotesError("");
    window.document.getElementById("personal-notes-workspace")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const resetNoteEditor = () => {
    setEditingNoteId(null);
    setNoteTitle("");
    setNoteContent("");
    setNotesError("");
    setNotesMessage("");
  };

  const savePersonalNote = async (event) => {
    event.preventDefault();
    const cleanTitle = noteTitle.trim();
    if (!cleanTitle) {
      setNotesError("Please enter a title for your note.");
      return;
    }
    setNotesSaving(true);
    setNotesError("");
    setNotesMessage("");
    try {
      const accessToken = await getPersonalNotesAccessToken();
      const isEditing = Boolean(editingNoteId);
      const response = await fetch(
        isEditing
          ? apiUrl(`/notes/${encodeURIComponent(editingNoteId)}`)
          : apiUrl("/notes"),
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            title: cleanTitle,
            content: noteContent,
          }),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not save your note.");
      }
      resetNoteEditor();
      await loadPersonalNotes();
      setNotesMessage(isEditing ? "Note updated successfully." : "Note saved successfully.");
    } catch (error) {
      setNotesError(error.message || "Could not save your note.");
    } finally {
      setNotesSaving(false);
    }
  };

  const deletePersonalNote = async (note) => {
    if (!window.confirm(`Delete "${note.title || "this note"}"?`)) return;
    setDeletingNoteId(note.id);
    setNotesError("");
    setNotesMessage("");
    try {
      const accessToken = await getPersonalNotesAccessToken();
      const response = await fetch(
        apiUrl(`/notes/${encodeURIComponent(note.id)}`),
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || "Could not delete this note.");
      }
      setPersonalNotes((current) => current.filter((item) => item.id !== note.id));
      if (editingNoteId === note.id) resetNoteEditor();
      setNotesMessage("Note deleted successfully.");
    } catch (error) {
      setNotesError(error.message || "Could not delete this note.");
    } finally {
      setDeletingNoteId(null);
    }
  };

  // Load note and bookmark counts as soon as the signed-in dashboard mounts.
  // This keeps the Learning Space overview accurate after login or a browser refresh.
  useEffect(() => {
    let isMounted = true;

    const loadOverviewCounts = async () => {
      try {
        await Promise.all([loadPersonalNotes(), loadBookmarks()]);
      } finally {
        if (isMounted) setOverviewCountsLoading(false);
      }
    };

    loadOverviewCounts();

    return () => {
      isMounted = false;
    };
    // These loaders are local to this Dashboard instance and depend on the
    // authenticated user's current Supabase session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const navigateSidebar = (target) => {
    if (target === "learning-space") {
      setPendingSidebarTarget("");
      setActiveView("learning-space");
      return;
    }

    // Load saved flashcard sets whenever the Flashcards sidebar section is opened.
    if (target === "flashcards") {
      flashcardsAutoLoadStartedRef.current = true;
      setFlashcardsError("");
      setFlashcardsLoading(true);
      loadFlashcardSets();
    }

    // Keep the original dashboard-section navigation behaviour:
    // these sections render inside the dashboard view and scroll to their anchors.
    setPendingSidebarTarget(target);
    setActiveView("dashboard");
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
    }
  };

  const openUpload = () => {
    setUploadError("");
    setUploadResult(null);
    setShowUpload(true);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    setUploadError("");
    setUploadResult(null);

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Please select a PDF file.");
      setShowUpload(true);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setUploadError("File size must be 50 MB or less.");
      setShowUpload(true);
      return;
    }

    if (file.size === 0) {
      setUploadError("This file is empty. Please choose another PDF.");
      setShowUpload(true);
      return;
    }

    setUploading(true);
    setShowUpload(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        apiUrl("/upload-pdf"),
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Something went wrong while uploading the PDF."
        );
      }

      // Save the original PDF in the user's private Supabase Storage folder.
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${user.id}/${crypto.randomUUID()}_${safeFileName}`;

      const { error: storageError } = await supabase.storage
        .from("study-pdfs")
        .upload(storagePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (storageError) {
        throw new Error(
          `PDF text was extracted, but permanent storage failed: ${storageError.message}`
        );
      }

      // Save document details and extracted text in the documents table.
      const { data: savedDocument, error: databaseError } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          filename: file.name,
          storage_path: storagePath,
          file_size: file.size,
          total_pages: data.total_pages,
          extracted_text: data.extracted_text,
        })
        .select("id")
        .single();

      if (databaseError || !savedDocument?.id) {
        // Avoid leaving an unlisted file in Storage if metadata saving fails.
        await supabase.storage.from("study-pdfs").remove([storagePath]);
        throw new Error(
          `PDF was uploaded, but its document record could not be saved: ${databaseError?.message || "Document ID was not returned."}`
        );
      }

      // Build searchable chunks so the newly uploaded PDF is ready for chat.
      let ragProcessing = "ready";
      let ragMessage = "Your PDF is ready for Chat with PDF.";
      try {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const accessToken = sessionData?.session?.access_token;
        if (!accessToken) throw new Error("Login session not available.");

        const processResponse = await fetch(apiUrl("/process-document"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ document_id: savedDocument.id }),
        });
        const processResult = await processResponse.json();
        if (!processResponse.ok) {
          throw new Error(processResult.detail || "PDF indexing could not be completed.");
        }
      } catch (processingError) {
        ragProcessing = "failed";
        ragMessage = `PDF saved, but chat indexing did not finish: ${processingError.message}`;
      }

      setUploadResult({
        ...data,
        storage_saved: true,
        rag_processing: ragProcessing,
        rag_message: ragMessage,
      });
      await loadDocuments();
    } catch (error) {
      if (error instanceof TypeError) {
        setUploadError(
          "Could not connect to the backend. Please check that your FastAPI server is running."
        );
      } else {
        setUploadError(
          error.message || "Could not upload the PDF. Please try again."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileMenuOpen}
        aria-controls="study-buddy-dashboard-sidebar"
        onClick={() => setMobileMenuOpen((open) => !open)}
      >
        <span aria-hidden="true">{mobileMenuOpen ? "×" : "☰"}</span>
        {mobileMenuOpen ? "Close" : "Menu"}
      </button>
      <aside
        id="study-buddy-dashboard-sidebar"
        className={`dashboard-sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}
      >
        <a className="brand dashboard-brand" href="#">
          <span className="brand-mark">s.</span>
          <span>
            studybuddy<span className="brand-ai">.ai</span>
          </span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="dashboard-nav" onClick={() => setMobileMenuOpen(false)}>
          <button
            type="button"
            className={`dashboard-nav-item ${activeView === "dashboard" ? "active" : ""}`}
            onClick={() => navigateSidebar("overview")}
          >
            <span>⌂</span> Overview
          </button>
          <button type="button" className="dashboard-nav-item" onClick={() => navigateSidebar("my-pdfs")}>
            <span>▤</span> My Documents
          </button>
          <button type="button" className="dashboard-nav-item" onClick={() => navigateSidebar("summary")}>
            <span>✳</span> AI Summaries
          </button>
          <button type="button" className="dashboard-nav-item" onClick={() => navigateSidebar("quiz")}>
            <span>▧</span> Quizzes
          </button>
          <button type="button" className="dashboard-nav-item" onClick={() => navigateSidebar("flashcards")}>
            <span>▣</span> Flashcards
          </button>
          <button
            type="button"
            className={`dashboard-nav-item ${activeView === "learning-space" ? "active" : ""}`}
            onClick={() => navigateSidebar("learning-space")}
          >
            <span>◎</span> Learning Space
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="dashboard-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <strong>{fullName}</strong>
              <span>Free account</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            ↗ {loggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </aside>

      {activeView === "dashboard" ? (
      <main className="dashboard-main" id="overview">
        <header className="dashboard-header">
          <div>
            <span className="section-label">YOUR PERSONAL STUDY SPACE</span>
            <h1>Good to see you, {firstName}.</h1>
            <p>What would you like to learn today?</p>
          </div>

          <div className="dashboard-header-avatar">
            {firstName.charAt(0).toUpperCase()}
          </div>

        </header>

        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-kicker">
              A LITTLE PROGRESS EVERY DAY
            </span>
            <h2>Your next learning session starts here.</h2>
            <p>
              Bring your study material. We'll help you understand it,
              organise it and revise it.
            </p>
          </div>
          <div className="welcome-decoration">s.</div>
        </section>

        <section className="dashboard-section" id="documents">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">GET STARTED</span>
              <h2>Your study tools</h2>
            </div>
          </div>

          <div className="dashboard-tools-grid">
            <article className="dashboard-tool-card upload-tool">
              <div className="tool-icon">↑</div>
              <span className="tool-tag">START HERE</span>
              <h3>Upload a PDF</h3>
              <p>
                Add your notes, textbook or study material to begin.
              </p>

              <button
                className="tool-action"
                onClick={openUpload}
                disabled={uploading}
              >
                PDF Upload <span>↗</span>
              </button>

              <span className="coming-soon">
                {uploadResult ? "Last upload successful" : "PDF upload available"}
              </span>
            </article>

            <article className="dashboard-tool-card">
              <div className="tool-icon">✳</div>
              <span className="tool-tag">UNDERSTAND BETTER</span>
              <h3>Smart Summary</h3>
              <p>
                Turn lengthy study material into clear, structured notes.
              </p>
              <button className="tool-action" onClick={showSummaryTool}>
                Create a summary <span>↗</span>
              </button>
              <span className="coming-soon">Ready to use</span>
            </article>

            <article className="dashboard-tool-card">
              <div className="tool-icon">⌕</div>
              <span className="tool-tag">YOUR AI STUDY PARTNER</span>
              <h3>Chat with PDF</h3>
              <p>
                Ask questions and get answers grounded in your documents.
              </p>
              <button className="tool-action" onClick={openChatTool}>
                Ask your PDF <span>↗</span>
              </button>
              <span className="coming-soon">PDF-grounded chat available</span>
            </article>

            <article className="dashboard-tool-card">
              <div className="tool-icon">▤</div>
              <span className="tool-tag">TEST YOURSELF</span>
              <h3>AI Quiz</h3>
              <p>
                Practise with questions generated from your study material.
              </p>
              <button className="tool-action" onClick={openQuizTool}>
                Start a quiz <span>↗</span>
              </button>
              <span className="coming-soon">Generate a quiz from your PDF</span>
            </article>

            <article className="dashboard-tool-card">
              <div className="tool-icon">▧</div>
              <span className="tool-tag">REVISE SMARTER</span>
              <h3>Flashcards</h3>
              <p>
                Remember important concepts with quick revision cards.
              </p>
              <button className="tool-action" onClick={openFlashcardsTool}>
                View flashcards <span>↗</span>
              </button>
              <span className="coming-soon">Generate and revise saved cards</span>
            </article>

            <article className="dashboard-tool-card account-tool">
              <div className="tool-icon">◎</div>
              <span className="tool-tag">YOUR ACCOUNT</span>
              <h3>Learning space</h3>
              <p>
                Keep your study materials, personal notes and revision resources together.
              </p>
              <button
                type="button"
                className="tool-action"
                onClick={() => setActiveView("learning-space")}
              >
                Open learning space <span>↗</span>
              </button>
              <span className="coming-soon">Your personal study space</span>
            </article>
          </div>
        </section>

        <section className="my-pdfs-section" id="my-pdfs">
          <div className="dashboard-section-heading my-pdfs-heading">
            <div>
              <span className="section-label">YOUR LIBRARY</span>
              <h2>My PDFs</h2>
              <p className="my-pdfs-subtitle">Your privately stored study material, all in one place.</p>
            </div>
            <button
              className="my-pdfs-refresh"
              onClick={loadDocuments}
              disabled={documentsLoading}
            >
              {documentsLoading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          {documentsLoading ? (
            <div className="my-pdfs-message">Loading your saved PDFs...</div>
          ) : documentsError ? (
            <div className="my-pdfs-message my-pdfs-error">
              <strong>Couldn't load your PDFs.</strong>
              <span>{documentsError}</span>
              <button onClick={loadDocuments}>Try again</button>
            </div>
          ) : documents.length === 0 ? (
            <div className="my-pdfs-empty">
              <span className="my-pdfs-empty-icon">▤</span>
              <strong>No PDFs saved yet</strong>
              <p>Upload your first study PDF and it will appear here.</p>
              <button onClick={openUpload}>Upload a PDF <span>↗</span></button>
            </div>
          ) : (
            <div className="my-pdfs-list">
              {documents.map((document) => (
                <article className="my-pdf-item" key={document.id}>
                  <div className="my-pdf-icon">PDF</div>
                  <div className="my-pdf-details">
                    <strong title={document.filename}>{document.filename}</strong>
                    <span>
                      {document.total_pages ?? "—"} pages
                      {document.file_size ? ` · ${(document.file_size / (1024 * 1024)).toFixed(2)} MB` : ""}
                      {document.created_at ? ` · ${new Date(document.created_at).toLocaleDateString()}` : ""}
                    </span>
                  </div>
                  <div className="my-pdf-actions">
                    <button onClick={() => openDocument(document)}>Open PDF <span>↗</span></button>
                    <button
                      className="my-pdf-delete"
                      onClick={() => deleteDocument(document)}
                      disabled={deletingDocumentId === document.id}
                    >
                      {deletingDocumentId === document.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="chat-workspace" id="chat-with-pdf">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">YOUR AI STUDY PARTNER</span>
              <h2>Chat with your PDF</h2>
              <p className="my-pdfs-subtitle">
                Ask a question. Study Buddy will first look for the answer in your selected PDF.
              </p>
            </div>
          </div>

          <div className="chat-controls">
            <label className="summary-field">
              <span>Select a PDF</span>
              <select
                value={selectedChatDocument}
                onChange={(event) => {
                  setSelectedChatDocument(event.target.value);
                  setChatMessages([]);
                  setChatError("");
                }}
                disabled={documents.length === 0 || chatLoading}
              >
                <option value="">Choose from My PDFs</option>
                {documents.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.filename}{item.processing_status && item.processing_status !== "ready" ? " · Processing required" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="summary-field">
              <span>Answer language</span>
              <select value={chatLanguage} onChange={(event) => setChatLanguage(event.target.value)} disabled={chatLoading}>
                <option value="english">English</option>
                <option value="hinglish">Hinglish</option>
              </select>
            </label>
            <button
              type="button"
              className="my-pdfs-refresh"
              onClick={() => setChatMessages([])}
              disabled={chatLoading || chatMessages.length === 0}
            >
              Clear chat
            </button>
          </div>

          {documents.length === 0 ? (
            <div className="my-pdfs-message">Upload a PDF first. Your saved PDFs will appear here.</div>
          ) : (
            <>
              <div className="chat-transcript" aria-live="polite">
                {chatMessages.length === 0 && (
                  <div className="chat-empty-state">
                    <span className="chat-empty-icon">⌕</span>
                    <strong>What would you like to understand?</strong>
                    <p>Start with a question about the selected PDF. Answers from the PDF and the public web are kept separate.</p>
                  </div>
                )}

                {chatMessages.map((message, index) => (
                  <article className={`chat-message ${message.role === "user" ? "chat-message-user" : "chat-message-assistant"}`} key={`${message.role}-${index}`}>
                    {message.role === "user" ? (
                      <div className="chat-user-bubble">{message.content}</div>
                    ) : (
                      <div className="chat-answer-card">
                        <div className="chat-answer-label">
                          <span>{message.mode === "external" ? "OUTSIDE YOUR PDF · WEB SEARCH" : "ANSWER FROM YOUR PDF"}</span>
                          {message.mode === "external" && !message.grounded && <em>Source verification unavailable</em>}
                          {message.mode === "pdf" && message.pdfAnswerFound === false && <em>Not found in this PDF</em>}
                        </div>
                        <div className="summary-content chat-answer-content">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.answer || "No answer was returned."}</ReactMarkdown>
                        </div>
                        {message.mode === "pdf" && message.citations?.length > 0 && (
                          <div className="chat-citations">
                            <strong>PDF references</strong>
                            {message.citations.map((citation, citationIndex) => (
                              <span key={`${citation.page}-${citationIndex}`}>{citation.label || `Page ${citation.page}`}</span>
                            ))}
                          </div>
                        )}
                        {message.mode === "external" && message.sources?.length > 0 && (
                          <div className="chat-citations chat-web-sources">
                            <strong>External web sources</strong>
                            {message.sources.map((source, sourceIndex) => (
                              <a href={source.url} target="_blank" rel="noopener noreferrer" key={`${source.url}-${sourceIndex}`}>
                                {source.title || source.url} ↗
                              </a>
                            ))}
                          </div>
                        )}
                        {message.mode === "pdf" && message.pdfAnswerFound === true && message.bookmarkVerificationId && (
                          <button
                            type="button"
                            className="chat-external-button"
                            onClick={() => saveChatAnswerBookmark(message, `${index}-${message.bookmarkVerificationId}`)}
                            disabled={savingChatBookmarkId === `${index}-${message.bookmarkVerificationId}` || savedChatBookmarkIds.includes(`${index}-${message.bookmarkVerificationId}`)}
                          >
                            {savedChatBookmarkIds.includes(`${index}-${message.bookmarkVerificationId}`)
                              ? "✓ Bookmarked"
                              : savingChatBookmarkId === `${index}-${message.bookmarkVerificationId}`
                                ? "Saving..."
                                : "☆ Save answer"}
                          </button>
                        )}
                        {message.mode === "pdf" && message.offerExternal && (
                          <button
                            type="button"
                            className="chat-external-button"
                            onClick={() => sendChatQuestion("external", message.question)}
                            disabled={chatLoading}
                          >
                            Search outside this PDF ↗
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                ))}
                {chatLoading && <div className="chat-loading-line">Study Buddy is thinking...</div>}
                <div ref={chatEndRef} />
              </div>

              <form className="chat-composer" onSubmit={handleChatSubmit}>
                <textarea
                  value={chatQuestion}
                  onChange={(event) => setChatQuestion(event.target.value)}
                  placeholder="Ask anything about your selected PDF..."
                  rows={2}
                  disabled={chatLoading || !selectedChatDocument}
                />
                <button type="submit" disabled={chatLoading || !chatQuestion.trim() || !selectedChatDocument}>
                  {chatLoading ? "Thinking..." : "Send ↗"}
                </button>
              </form>
            </>
          )}
          {chatError && <div className="summary-feedback summary-feedback-error" role="alert">{chatError}</div>}
        </section>

        <section className="summary-workspace" id="summary">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">UNDERSTAND BETTER</span>
              <h2>AI PDF Summary</h2>
              <p className="my-pdfs-subtitle">
                Turn one of your saved PDFs into clear study notes.
              </p>
            </div>
          </div>

          <div className="summary-generator-panel">
            <form className="summary-generator-form" onSubmit={generateSummary}>
              <label className="summary-field">
                <span>Select a PDF</span>
                <select
                  value={selectedSummaryDocument}
                  onChange={(event) => setSelectedSummaryDocument(event.target.value)}
                  disabled={documents.length === 0 || generatingSummary}
                  required
                >
                  <option value="">Choose from My PDFs</option>
                  {documents.map((document) => (
                    <option value={document.id} key={document.id}>
                      {document.filename}
                    </option>
                  ))}
                </select>
              </label>

              <label className="summary-field">
                <span>Summary type</span>
                <select value={summaryType} onChange={(event) => setSummaryType(event.target.value)} disabled={generatingSummary}>
                  <option value="short">Short summary</option>
                  <option value="detailed">Detailed summary</option>
                </select>
              </label>

              <label className="summary-field">
                <span>Language</span>
                <select value={summaryLanguage} onChange={(event) => setSummaryLanguage(event.target.value)} disabled={generatingSummary}>
                  <option value="english">English</option>
                  <option value="hinglish">Hinglish</option>
                </select>
              </label>

              <button className="summary-generate-button" type="submit" disabled={generatingSummary || documents.length === 0}>
                {generatingSummary ? "Generating summary..." : "Generate summary"}
                {!generatingSummary && <span>↗</span>}
              </button>
            </form>

            {documents.length === 0 && (
              <p className="summary-helper">Upload a PDF first. Your saved PDFs will appear in this list.</p>
            )}
            {summaryError && <div className="summary-feedback summary-feedback-error" role="alert">{summaryError}</div>}
            {generatingSummary && <div className="summary-feedback">Your PDF is being processed. This may take a little while.</div>}
          </div>

          {currentSummary && (
            <article className="generated-summary">
              <div className="generated-summary-heading">
                <div>
                  <span className="section-label">YOUR STUDY NOTES</span>
                  <h3>{currentSummary.filename || "Study PDF"}</h3>
                  <p>{currentSummary.summary_type === "short" ? "Short" : "Detailed"} · {currentSummary.language === "hinglish" ? "Hinglish" : "English"}</p>
                </div>
                <span className="summary-saved-label">Saved</span>
              </div>
              <div className="summary-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {currentSummary.content}
                </ReactMarkdown>
              </div>
            </article>
          )}

          <div className="saved-summaries">
            <div className="saved-summaries-heading">
              <div>
                <span className="section-label">YOUR STUDY HISTORY</span>
                <h3>Saved summaries</h3>
              </div>
              <button
                className="my-pdfs-refresh"
                onClick={async () => {
                  setSummariesLoading(true);
                  await loadSummaries();
                }}
                disabled={summariesLoading}
                type="button"
              >
                {summariesLoading ? "Loading..." : "↻ Refresh"}
              </button>
            </div>

            {summariesLoading ? (
              <div className="my-pdfs-message">Loading your saved summaries...</div>
            ) : savedSummaries.length === 0 ? (
              <div className="my-pdfs-message">No summaries saved yet. Generate your first summary above.</div>
            ) : (
              <div className="saved-summaries-list">
                {savedSummaries.map((summary) => {
                  const sourceDocument = documents.find((item) => item.id === summary.document_id);
                  return (
                    <article className="saved-summary-item" key={summary.id}>
                      <div className="saved-summary-mark">✳</div>
                      <div className="saved-summary-info">
                        <strong>{sourceDocument?.filename || "Study PDF"}</strong>
                        <span>{summary.summary_type === "short" ? "Short" : "Detailed"} · {summary.language === "hinglish" ? "Hinglish" : "English"} · {new Date(summary.created_at).toLocaleString()}</span>
                      </div>
                      <button type="button" onClick={() => setCurrentSummary({...summary, filename: sourceDocument?.filename || "Study PDF"})}>
                        View summary
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="quiz-workspace" id="quiz">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">PRACTICE AND IMPROVE</span>
              <h2>AI-generated quiz</h2>
              <p className="my-pdfs-subtitle">
                Test your understanding with questions created from your selected PDF.
              </p>
            </div>
          </div>

          {!activeQuiz && !quizResult && (
            <div className="quiz-setup-panel">
              <form className="quiz-setup-form" onSubmit={generateQuiz}>
                <label className="summary-field">
                  <span>Select a PDF</span>
                  <select
                    value={selectedQuizDocument}
                    onChange={(event) => {
                      setSelectedQuizDocument(event.target.value);
                      setQuizError("");
                    }}
                    disabled={documents.length === 0 || generatingQuiz}
                    required
                  >
                    <option value="">Choose from My PDFs</option>
                    {documents.map((item) => (
                      <option value={item.id} key={item.id}>
                        {item.filename}{item.processing_status !== "ready" ? " · Not ready" : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="summary-field">
                  <span>Number of questions</span>
                  <select
                    value={quizQuestionCount}
                    onChange={(event) => setQuizQuestionCount(event.target.value)}
                    disabled={generatingQuiz}
                  >
                    {[5, 10, 15, 20].map((count) => (
                      <option value={String(count)} key={count}>{count} questions</option>
                    ))}
                  </select>
                </label>

                <label className="summary-field">
                  <span>Difficulty</span>
                  <select
                    value={quizDifficulty}
                    onChange={(event) => setQuizDifficulty(event.target.value)}
                    disabled={generatingQuiz}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </label>

                <label className="summary-field">
                  <span>Language</span>
                  <select
                    value={quizLanguage}
                    onChange={(event) => setQuizLanguage(event.target.value)}
                    disabled={generatingQuiz}
                  >
                    <option value="english">English</option>
                    <option value="hinglish">Hinglish</option>
                  </select>
                </label>

                <button
                  className="summary-generate-button"
                  type="submit"
                  disabled={generatingQuiz || documents.length === 0}
                >
                  {generatingQuiz ? "Generating quiz..." : "Generate quiz"}
                  {!generatingQuiz && <span>↗</span>}
                </button>
              </form>

              {documents.length === 0 && (
                <p className="summary-helper">Upload a PDF first. Your saved PDFs will appear here.</p>
              )}
              {generatingQuiz && (
                <div className="summary-feedback">
                  Study Buddy is creating questions from your PDF. This may take a moment.
                </div>
              )}
            </div>
          )}

          {activeQuiz && (
            <div className="quiz-attempt-panel">
              <div className="quiz-attempt-heading">
                <div>
                  <span className="section-label">YOUR QUIZ</span>
                  <h3>{activeQuiz.filename || "Study PDF"}</h3>
                  <p>{activeQuiz.questions.length} questions · {activeQuiz.difficulty} · {activeQuiz.language}</p>
                </div>
                <span className="quiz-progress-count">
                  {quizAnswers.filter((answer) => answer !== -1).length}/{activeQuiz.questions.length} answered
                </span>
              </div>

              <div className="quiz-question-list">
                {activeQuiz.questions.map((question, questionIndex) => (
                  <article className="quiz-question-card" key={`${activeQuiz.id}-${questionIndex}`}>
                    <div className="quiz-question-topline">
                      <span>QUESTION {questionIndex + 1}</span>
                      <span>{quizAnswers[questionIndex] === -1 ? "Not answered" : "Answer selected"}</span>
                    </div>
                    <h4>{question.question}</h4>
                    <div className="quiz-options-list">
                      {question.options.map((option, optionIndex) => (
                        <label
                          className={`quiz-option ${quizAnswers[questionIndex] === optionIndex ? "selected" : ""}`}
                          key={`${questionIndex}-${optionIndex}`}
                        >
                          <input
                            type="radio"
                            name={`quiz-question-${questionIndex}`}
                            value={optionIndex}
                            checked={quizAnswers[questionIndex] === optionIndex}
                            onChange={() => {
                              setQuizAnswers((current) =>
                                current.map((answer, index) =>
                                  index === questionIndex ? optionIndex : answer
                                )
                              );
                            }}
                          />
                          <span className="quiz-option-letter">{String.fromCharCode(65 + optionIndex)}</span>
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              <div className="quiz-submit-row">
                <p>Unanswered questions will be marked incorrect.</p>
                <button
                  type="button"
                  className="summary-generate-button"
                  onClick={submitQuiz}
                  disabled={quizSubmitting}
                >
                  {quizSubmitting ? "Checking answers..." : "Submit quiz"}
                  {!quizSubmitting && <span>✓</span>}
                </button>
              </div>
            </div>
          )}

          {quizResult && (
            <div className="quiz-results-panel">
              <div className="quiz-score-card">
                <span className="section-label">QUIZ COMPLETED</span>
                <div className="quiz-score-number">{quizResult.percentage}%</div>
                <h3>{quizResult.score} out of {quizResult.total_questions} correct</h3>
                <p>{quizResult.filename || "Study PDF"}</p>
              </div>

              <div className="quiz-results-heading">
                <h3>Answer review</h3>
                <span>{quizResult.total_questions} questions</span>
              </div>

              <div className="quiz-question-list">
                {quizResult.results.map((item) => (
                  <article className="quiz-review-card" key={item.question_number}>
                    <div className="quiz-question-topline">
                      <span>QUESTION {item.question_number}</span>
                      <strong className={item.is_correct ? "quiz-correct-label" : "quiz-wrong-label"}>
                        {item.is_correct ? "Correct" : "Incorrect"}
                      </strong>
                    </div>
                    <h4>{item.question}</h4>
                    <div className="quiz-review-answers">
                      <p>
                        <strong>Your answer:</strong>{" "}
                        {item.selected_answer || "Not answered"}
                      </p>
                      {!item.is_correct && (
                        <p>
                          <strong>Correct answer:</strong> {item.correct_answer}
                        </p>
                      )}
                    </div>
                    {item.explanation && (
                      <div className="quiz-explanation">
                        <strong>Explanation</strong>
                        <p>{item.explanation}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>

              <button type="button" className="summary-generate-button quiz-new-button" onClick={startNewQuiz}>
                Generate another quiz <span>↗</span>
              </button>
            </div>
          )}

          {quizError && (
            <div className="summary-feedback summary-feedback-error" role="alert">
              {quizError}
            </div>
          )}
        </section>

        <section className="flashcards-workspace" id="flashcards">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-label">REVISE SMARTER</span>
              <h2>AI flashcards</h2>
              <p className="my-pdfs-subtitle">Create concise question-and-answer cards from your PDF and revisit them anytime.</p>
            </div>
            <button
              type="button"
              className="my-pdfs-refresh"
              onClick={() => {
                setFlashcardsError("");
                setFlashcardsLoading(true);
                loadFlashcardSets();
              }}
              disabled={flashcardsLoading}
            >
              {flashcardsLoading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          <div className="flashcard-generator-panel">
            <form className="flashcard-generator-form" onSubmit={generateFlashcards}>
              <label className="summary-field">
                <span>Select a PDF</span>
                <select value={selectedFlashcardDocument} onChange={(event) => setSelectedFlashcardDocument(event.target.value)} disabled={documents.length === 0 || generatingFlashcards} required>
                  <option value="">Choose from My PDFs</option>
                  {documents.map((item) => (
                    <option value={item.id} key={item.id}>{item.filename}{item.processing_status !== "ready" ? " · Not ready" : ""}</option>
                  ))}
                </select>
              </label>
              <label className="summary-field">
                <span>Number of cards</span>
                <select value={flashcardCount} onChange={(event) => setFlashcardCount(event.target.value)} disabled={generatingFlashcards}>
                  {[5, 10, 15, 20].map((count) => <option value={String(count)} key={count}>{count} cards</option>)}
                </select>
              </label>
              <label className="summary-field">
                <span>Language</span>
                <select value={flashcardLanguage} onChange={(event) => setFlashcardLanguage(event.target.value)} disabled={generatingFlashcards}>
                  <option value="english">English</option>
                  <option value="hinglish">Hinglish</option>
                </select>
              </label>
              <button className="summary-generate-button" type="submit" disabled={generatingFlashcards || documents.length === 0}>
                {generatingFlashcards ? "Generating flashcards..." : "Generate flashcards"}
                {!generatingFlashcards && <span>↗</span>}
              </button>
            </form>
            {documents.length === 0 && <p className="summary-helper">Upload a PDF first. Your saved PDFs will appear in this list.</p>}
            {generatingFlashcards && <div className="summary-feedback">Study Buddy is creating and saving your flashcards. This may take a moment.</div>}
          </div>

          {flashcardsError && <div className="summary-feedback summary-feedback-error" role="alert">{flashcardsError}</div>}

          {activeFlashcardSet && (
            <div className="flashcard-study-panel">
              <div className="flashcard-set-heading">
                <div>
                  <span className="section-label">YOUR REVISION DECK</span>
                  <h3>{activeFlashcardSet.title || "Saved flashcards"}</h3>
                  <p>{activeFlashcardSet.cards?.length || 0} cards · {activeFlashcardSet.language || "english"}</p>
                </div>
                <button type="button" className="my-pdfs-refresh" onClick={() => setActiveFlashcardSet(null)}>Close deck</button>
              </div>
              <div className="flashcard-grid">
                {(activeFlashcardSet.cards || []).map((card, index) => {
                  const isFlipped = Boolean(flippedFlashcards[index]);
                  return (
                    <button type="button" className={`flashcard ${isFlipped ? "is-flipped" : ""}`} key={`${activeFlashcardSet.id}-${index}`} onClick={() => setFlippedFlashcards((current) => ({ ...current, [index]: !current[index] }))} aria-label={`Flashcard ${index + 1}. ${isFlipped ? "Show question" : "Show answer"}`}>
                      <span className="flashcard-number">CARD {index + 1} / {activeFlashcardSet.cards.length}</span>
                      <span className="flashcard-side-label">{isFlipped ? "ANSWER" : "QUESTION"}</span>
                      <span className="flashcard-main-text">{isFlipped ? card.back : card.front}</span>
                      <span className="flashcard-flip-hint">Click to {isFlipped ? "see question" : "reveal answer"} ↻</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="saved-flashcard-sets">
            <div className="saved-flashcard-heading">
              <div>
                <span className="section-label">YOUR STUDY HISTORY</span>
                <h3>Saved flashcard sets</h3>
              </div>
            </div>
            {flashcardsLoading ? (
              <div className="my-pdfs-message">Loading your saved flashcards...</div>
            ) : savedFlashcardSets.length === 0 ? (
              <div className="my-pdfs-message">No flashcard sets saved yet. Generate your first set above.</div>
            ) : (
              <div className="saved-flashcard-list">
                {savedFlashcardSets.map((flashcardSet) => {
                  const sourceDocument = documents.find((item) => item.id === flashcardSet.document_id);
                  return (
                    <article className="saved-flashcard-item" key={flashcardSet.id}>
                      <div className="saved-flashcard-mark">▣</div>
                      <div className="saved-flashcard-info">
                        <strong>{flashcardSet.title || sourceDocument?.filename || "Flashcard set"}</strong>
                        <span>{flashcardSet.cards?.length || 0} cards · {flashcardSet.language || "english"}{flashcardSet.created_at ? ` · ${new Date(flashcardSet.created_at).toLocaleString()}` : ""}</span>
                      </div>
                      <div className="saved-flashcard-actions">
                        <button type="button" onClick={() => viewFlashcardSet(flashcardSet)}>Study cards</button>
                        <button type="button" className="flashcard-delete-button" onClick={() => deleteFlashcardSet(flashcardSet)} disabled={deletingFlashcardId === flashcardSet.id}>{deletingFlashcardId === flashcardSet.id ? "Deleting..." : "Delete"}</button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="dashboard-bottom-note">
          <span>✳</span>
          <p>
            Your learning journey is just getting started. Upload your first
            PDF and make it count.
          </p>
        </section>
      </main>
      ) : (
        <main className="dashboard-main learning-space-main">
          <header className="dashboard-header learning-space-header">
            <div>
              <span className="section-label">YOUR PERSONAL WORKSPACE</span>
              <h1>Learning Space</h1>
              <p>One place to organise your study material and track your learning.</p>
            </div>
            <button
              type="button"
              className="learning-space-back"
              onClick={() => setActiveView("dashboard")}
            >
              ← Back to Overview
            </button>
          </header>

          <section className="learning-space-welcome">
            <span className="dashboard-kicker">YOUR LEARNING, IN ONE PLACE</span>
            <h2>Build a learning routine that works for you.</h2>
            <p>Access your materials, keep personal notes, follow your progress and save topics for revision.</p>
          </section>

          <section className="learning-space-grid" aria-label="Learning Space features">
            <article className="learning-space-card">
              <div className="learning-space-icon">▤</div>
              <span className="tool-tag">YOUR LIBRARY</span>
              <h2>My Learning Materials</h2>
              <p>Find the PDFs you have uploaded to Study Buddy.</p>
              <strong className="learning-space-stat">{documents.length} {documents.length === 1 ? "document" : "documents"}</strong>
              <button type="button" onClick={() => setActiveView("dashboard")}>Go to My PDFs <span>↗</span></button>
            </article>

            <article className="learning-space-card">
              <div className="learning-space-icon">✎</div>
              <span className="tool-tag">YOUR THOUGHTS</span>
              <h2>Personal Notes</h2>
              <p>Create, edit and save your own study notes. Your notes stay linked to your account.</p>
              <strong className="learning-space-stat">
                {overviewCountsLoading
                  ? "Loading..."
                  : `${personalNotes.length} ${personalNotes.length === 1 ? "saved note" : "saved notes"}`}
              </strong>
              <button type="button" onClick={openPersonalNotes}>
                Open Personal Notes <span>↗</span>
              </button>
            </article>

            <article className="learning-space-card">
              <div className="learning-space-icon">▥</div>
              <span className="tool-tag">YOUR ACTIVITY</span>
              <h2>Learning Progress</h2>
              <p>See your quiz activity, scores and learning history.</p>
              <strong className="learning-space-stat">
                {learningProgress?.stats?.total_quizzes ?? "—"} {learningProgress?.stats?.total_quizzes === 1 ? "quiz completed" : "quizzes completed"}
              </strong>
              <button type="button" onClick={openLearningProgress}>
                View Learning Progress <span>↗</span>
              </button>
            </article>

            <article className="learning-space-card">
              <div className="learning-space-icon">☆</div>
              <span className="tool-tag">QUICK REVISION</span>
              <h2>Bookmarks</h2>
              <p>Save important topics and study resources so you can return to them later.</p>
              <strong className="learning-space-stat">
                {overviewCountsLoading
                  ? "Loading..."
                  : `${bookmarks.length} ${bookmarks.length === 1 ? "saved bookmark" : "saved bookmarks"}`}
              </strong>
              <button type="button" onClick={openBookmarks}>Open Bookmarks <span>↗</span></button>
            </article>
          </section>

          {bookmarksWorkspaceOpen && (
            <section className="personal-notes-workspace bookmarks-workspace" id="bookmarks-workspace">
              <div className="personal-notes-heading">
                <div>
                  <span className="section-label">QUICK REVISION</span>
                  <h2>PDF Bookmarks</h2>
                  <p>Save useful PDF pages, selected text and verified answers from PDF chat.</p>
                </div>
                <div className="personal-notes-heading-actions">
                  <button type="button" className="my-pdfs-refresh" onClick={loadBookmarks} disabled={bookmarksLoading}>
                    {bookmarksLoading ? "Loading..." : "↻ Refresh"}
                  </button>
                  <button type="button" className="my-pdfs-refresh" onClick={() => setBookmarksWorkspaceOpen(false)}>Close</button>
                </div>
              </div>

              <form className="personal-note-editor bookmark-editor" onSubmit={savePdfBookmark}>
                <span className="personal-notes-form-label">SAVE A PDF PAGE OR TEXT</span>
                <label>
                  <span>PDF document</span>
                  <select value={bookmarkDocumentId} onChange={(event) => setBookmarkDocumentId(event.target.value)} required>
                    <option value="">Choose from My PDFs</option>
                    {documents.map((document) => <option key={document.id} value={document.id}>{document.filename}</option>)}
                  </select>
                </label>
                <label>
                  <span>Bookmark type</span>
                  <select value={bookmarkType} onChange={(event) => setBookmarkType(event.target.value)}>
                    <option value="pdf_page">PDF Page</option>
                    <option value="pdf_text">Selected PDF Text</option>
                  </select>
                </label>
                <label>
                  <span>Title</span>
                  <input value={bookmarkTitle} onChange={(event) => setBookmarkTitle(event.target.value)} maxLength={300} placeholder="e.g. Binary Search - Important" required />
                </label>
                <label>
                  <span>Page number</span>
                  <input type="number" min="1" value={bookmarkPageNumber} onChange={(event) => setBookmarkPageNumber(event.target.value)} placeholder="e.g. 22" required />
                </label>
                {bookmarkType === "pdf_text" && (
                  <label>
                    <span>Selected text</span>
                    <textarea value={bookmarkContent} onChange={(event) => setBookmarkContent(event.target.value)} rows={5} maxLength={50000} placeholder="Open your PDF, select and copy the important text, then paste it here." required />
                  </label>
                )}
                <button type="submit" className="my-pdfs-refresh" disabled={savingBookmark || documents.length === 0}>
                  {savingBookmark ? "Saving..." : "☆ Save PDF Bookmark"}
                </button>
                <p className="bookmark-helper-text">For selected text, copy it from your PDF and paste it here. In-app text selection will be a later enhancement.</p>
              </form>

              {bookmarksError && <div className="summary-feedback summary-feedback-error" role="alert">{bookmarksError}</div>}
              {bookmarksMessage && <div className="summary-feedback summary-feedback-success" role="status">{bookmarksMessage}</div>}

              <div className="learning-progress-history">
                <div className="learning-progress-history-heading">
                  <div><span className="personal-notes-form-label">YOUR SAVED ITEMS</span><h3>Bookmarks ({bookmarks.length})</h3></div>
                </div>
                {bookmarksLoading ? (
                  <div className="my-pdfs-message">Loading bookmarks...</div>
                ) : bookmarks.length === 0 ? (
                  <div className="my-pdfs-message">No bookmarks yet. Save a PDF page or selected text to get started.</div>
                ) : (
                  <div className="bookmark-list">
                    {bookmarks.map((bookmark) => (
                      <article className="bookmark-item" key={bookmark.id}>
                        <div className="bookmark-item-main">
                          <span className="tool-tag">{bookmark.bookmark_type === "chat_answer" ? "PDF CHAT ANSWER" : bookmark.bookmark_type === "pdf_page" ? "PDF PAGE" : "PDF TEXT"}</span>
                          <h3>{bookmark.title || "Saved bookmark"}</h3>
                          <p className="bookmark-source">{bookmark.document_filename || "PDF"}{bookmark.page_number ? ` · Page ${bookmark.page_number}` : ""}</p>
                          {bookmark.content && <p className="bookmark-content">{bookmark.content}</p>}
                          {bookmark.citations?.length > 0 && <div className="chat-citations"><strong>PDF references</strong>{bookmark.citations.map((citation, citationIndex) => <span key={`${citation.page}-${citationIndex}`}>{citation.label || `Page ${citation.page}`}</span>)}</div>}
                          <small>{bookmark.created_at ? new Date(bookmark.created_at).toLocaleString() : ""}</small>
                        </div>
                        <div className="bookmark-item-actions">
                          {bookmark.bookmark_type === "pdf_page" && (
                            <button
                              type="button"
                              className="bookmark-view-button"
                              onClick={() => openPageBookmark(bookmark)}
                            >
                              View Page
                            </button>
                          )}
                          <button
                            type="button"
                            className="flashcard-delete-button"
                            onClick={() => deleteBookmark(bookmark)}
                            disabled={deletingBookmarkId === bookmark.id}
                          >
                            {deletingBookmarkId === bookmark.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {progressWorkspaceOpen && (
            <section className="learning-progress-workspace" id="learning-progress-workspace">
              <div className="learning-progress-heading">
                <div>
                  <span className="section-label">YOUR ACTIVITY</span>
                  <h2>Learning Progress</h2>
                  <p>Track your quiz performance and revisit your previous attempts.</p>
                </div>
                <div className="learning-progress-heading-actions">
                  <button type="button" className="my-pdfs-refresh" onClick={loadLearningProgress} disabled={progressLoading}>
                    {progressLoading ? "Loading..." : "↻ Refresh"}
                  </button>
                  <button type="button" className="my-pdfs-refresh" onClick={() => setProgressWorkspaceOpen(false)}>
                    Close
                  </button>
                </div>
              </div>

              {progressError && (
                <div className="summary-feedback summary-feedback-error" role="alert">
                  {progressError}
                </div>
              )}

              {progressLoading && !learningProgress ? (
                <div className="my-pdfs-message">Loading your learning progress...</div>
              ) : learningProgress ? (
                <>
                  <div className="learning-progress-stats">
                    <article className="learning-progress-stat-card">
                      <span>Total Quizzes</span>
                      <strong>{learningProgress.stats.total_quizzes}</strong>
                    </article>
                    <article className="learning-progress-stat-card">
                      <span>Questions Attempted</span>
                      <strong>{learningProgress.stats.total_questions}</strong>
                    </article>
                    <article className="learning-progress-stat-card">
                      <span>Correct Answers</span>
                      <strong>{learningProgress.stats.total_correct_answers}</strong>
                    </article>
                    <article className="learning-progress-stat-card">
                      <span>Average Score</span>
                      <strong>{learningProgress.stats.average_percentage}%</strong>
                    </article>
                    <article className="learning-progress-stat-card">
                      <span>Best Score</span>
                      <strong>{learningProgress.stats.best_percentage}%</strong>
                    </article>
                  </div>

                  <div className="learning-progress-history">
                    <div className="learning-progress-history-heading">
                      <div>
                        <span className="personal-notes-form-label">YOUR STUDY HISTORY</span>
                        <h3>Quiz Attempts ({learningProgress.quiz_attempts?.length || 0})</h3>
                      </div>
                    </div>
                    {!learningProgress.quiz_attempts?.length ? (
                      <div className="my-pdfs-message">No quiz attempts yet. Complete a quiz to see your progress here.</div>
                    ) : (
                      <div className="learning-progress-table-wrap">
                        <table className="learning-progress-table">
                          <thead>
                            <tr>
                              <th>Document</th>
                              <th>Score</th>
                              <th>Percentage</th>
                              <th>Difficulty</th>
                              <th>Language</th>
                              <th>Completed</th>
                            </tr>
                          </thead>
                          <tbody>
                            {learningProgress.quiz_attempts.map((attempt) => (
                              <tr key={attempt.id}>
                                <td>{attempt.filename || "Study PDF"}</td>
                                <td>{attempt.score}/{attempt.total_questions}</td>
                                <td><strong>{attempt.percentage}%</strong></td>
                                <td>{attempt.difficulty || "—"}</td>
                                <td>{attempt.language || "—"}</td>
                                <td>{attempt.created_at ? new Date(attempt.created_at).toLocaleString() : "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              ) : !progressError ? (
                <div className="my-pdfs-message">Your learning progress will appear here.</div>
              ) : null}
            </section>
          )}

          {notesWorkspaceOpen && (
            <section className="personal-notes-workspace" id="personal-notes-workspace">
              <div className="personal-notes-heading">
                <div>
                  <span className="section-label">YOUR THOUGHTS</span>
                  <h2>Personal Notes</h2>
                  <p>Create notes, keep useful explanations and revisit them anytime.</p>
                </div>
                <div className="personal-notes-heading-actions">
                  <button type="button" className="my-pdfs-refresh" onClick={loadPersonalNotes} disabled={notesLoading}>
                    {notesLoading ? "Loading..." : "↻ Refresh"}
                  </button>
                  <button type="button" className="my-pdfs-refresh" onClick={() => setNotesWorkspaceOpen(false)}>
                    Close
                  </button>
                </div>
              </div>

              <div className="personal-notes-layout">
                <form className="personal-note-editor" onSubmit={savePersonalNote}>
                  <span className="personal-notes-form-label">{editingNoteId ? "EDIT NOTE" : "NEW NOTE"}</span>
                  <label>
                    <span>Note title</span>
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(event) => setNoteTitle(event.target.value)}
                      placeholder="e.g. Important DSA concepts"
                      maxLength={200}
                      required
                    />
                  </label>
                  <label>
                    <span>Note content</span>
                    <textarea
                      value={noteContent}
                      onChange={(event) => setNoteContent(event.target.value)}
                      placeholder="Write your thoughts, definitions or revision points..."
                      rows={9}
                      maxLength={50000}
                    />
                  </label>
                  <div className="personal-note-editor-actions">
                    <button type="submit" disabled={notesSaving}>
                      {notesSaving ? "Saving..." : editingNoteId ? "Update Note" : "Save Note"}
                    </button>
                    {(editingNoteId || noteTitle || noteContent) && (
                      <button type="button" className="personal-note-cancel" onClick={resetNoteEditor} disabled={notesSaving}>
                        Clear
                      </button>
                    )}
                  </div>
                </form>

                <div className="personal-notes-list-panel">
                  <div className="personal-notes-list-heading">
                    <div>
                      <span className="personal-notes-form-label">YOUR NOTEBOOK</span>
                      <h3>Saved notes ({personalNotes.length})</h3>
                    </div>
                  </div>
                  {notesError && <div className="personal-notes-feedback error" role="alert">{notesError}</div>}
                  {notesMessage && <div className="personal-notes-feedback success" role="status">{notesMessage}</div>}
                  {notesLoading ? (
                    <div className="my-pdfs-message">Loading your notes...</div>
                  ) : personalNotes.length === 0 ? (
                    <div className="personal-notes-empty">
                      <span>✎</span>
                      <strong>No personal notes yet</strong>
                      <p>Create your first note using the editor.</p>
                    </div>
                  ) : (
                    <div className="personal-notes-list">
                      {personalNotes.map((note) => (
                        <article className={`personal-note-item ${editingNoteId === note.id ? "is-editing" : ""}`} key={note.id}>
                          <div className="personal-note-item-content">
                            <h4>{note.title || "Untitled Note"}</h4>
                            <p>{note.content || "No content added."}</p>
                            <span>{note.updated_at ? `Updated ${new Date(note.updated_at).toLocaleString()}` : ""}</span>
                          </div>
                          <div className="personal-note-item-actions">
                            <button type="button" onClick={() => startEditingNote(note)}>Edit</button>
                            <button type="button" className="personal-note-delete" onClick={() => deletePersonalNote(note)} disabled={deletingNoteId === note.id}>
                              {deletingNoteId === note.id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </main>
      )}

      {/* PDF Upload Window */}
      {showUpload && (
        <div
          className="upload-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget && !uploading) {
              setShowUpload(false);
            }
          }}
        >
          <div
            className="upload-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-title"
          >
            <button
              className="upload-close"
              onClick={() => setShowUpload(false)}
              disabled={uploading}
              aria-label="Close upload window"
            >
              ×
            </button>

            <span className="upload-modal-label">YOUR STUDY MATERIAL</span>
            <h2 id="upload-title">Upload your PDF</h2>
            <p className="upload-modal-description">
              Choose a PDF from your device. We'll extract its text so you
              can use it for your study tools.
            </p>

            {!uploadResult && !uploading && (
              <button
                className="upload-dropzone"
                onClick={() => fileInputRef.current?.click()}
              >
                <span className="upload-drop-icon">↑</span>
                <strong>Choose a PDF file</strong>
                <span>Click to browse your device</span>
                <small>PDF only · Maximum size 50 MB</small>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="upload-hidden-input"
              onChange={handleFileChange}
            />

            {uploading && (
              <div className="upload-status">
                <div className="upload-spinner"></div>
                <strong>Processing your PDF...</strong>
                <p>Extracting text from your study material. Please wait.</p>
              </div>
            )}

            {uploadError && (
              <div className="upload-error">
                <strong>Upload unsuccessful</strong>
                <p>{uploadError}</p>
                <button
                  onClick={() => {
                    setUploadError("");
                    fileInputRef.current?.click();
                  }}
                >
                  Try again
                </button>
              </div>
            )}

            {uploadResult && (
              <div className="upload-success">
                <div className="upload-success-heading">
                  <span className="upload-success-icon">✓</span>
                  <div>
                    <strong>PDF saved successfully</strong>
                    <p>{uploadResult.message} Your PDF is also saved in your private Study Buddy storage.</p>
                    <p>{uploadResult.rag_message}</p>
                  </div>
                </div>

                <div className="upload-file-details">
                  <div>
                    <span>FILE NAME</span>
                    <strong>{uploadResult.filename}</strong>
                  </div>
                  <div>
                    <span>TOTAL PAGES</span>
                    <strong>{uploadResult.total_pages}</strong>
                  </div>
                </div>

                <div className="extracted-text-heading">
                  <strong>Extracted text</strong>
                  <span>Preview</span>
                </div>

                <pre className="extracted-text">
                  {uploadResult.extracted_text}
                </pre>

                <button
                  className="upload-done-button"
                  onClick={() => setShowUpload(false)}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {activePdfViewer && (
        <div className="pdf-reader-overlay" role="dialog" aria-modal="true" aria-label={`PDF reader: ${activePdfViewer.filename}`}>
          <section className="pdf-reader-modal">
            <header className="pdf-reader-header">
              <div>
                <span className="section-label">STUDY BUDDY PDF READER</span>
                <h2>{activePdfViewer.filename}</h2>
              </div>
              <button type="button" className="my-pdfs-refresh" onClick={closePdfViewer}>Close PDF ✕</button>
            </header>
            <div className="pdf-reader-toolbar">
              <button type="button" onClick={() => setPdfViewerPage((page) => Math.max(1, page - 1))} disabled={pdfViewerPage <= 1}>← Previous</button>
              <label>Page <input type="number" min="1" max={activePdfViewer.totalPages} value={pdfViewerPage} onChange={(event) => setPdfViewerPage(Math.min(activePdfViewer.totalPages, Math.max(1, Number(event.target.value) || 1)))} /> / {activePdfViewer.totalPages}</label>
              <button type="button" onClick={() => setPdfViewerPage((page) => Math.min(activePdfViewer.totalPages, page + 1))} disabled={pdfViewerPage >= activePdfViewer.totalPages}>Next →</button>
              <button type="button" className="pdf-reader-bookmark-button" onClick={() => savePdfViewerBookmark("pdf_page")} disabled={pdfViewerSaving}>{pdfViewerSaving ? "Saving..." : "☆ Bookmark This Page"}</button>
            </div>
            <div className="pdf-reader-body">
              <iframe
                key={`${activePdfViewer.id}-${pdfViewerPage}`}
                title={activePdfViewer.filename}
                src={`${activePdfViewer.objectUrl}#page=${pdfViewerPage}&toolbar=1&navpanes=0`}
              />
              <aside className="pdf-reader-selection-panel">
                <span className="personal-notes-form-label">SAVE IMPORTANT TEXT</span>
                <p>PDF में text select करके copy करो, फिर यहाँ paste करके bookmark कर दो।</p>
                <input value={pdfViewerTextTitle} onChange={(event) => setPdfViewerTextTitle(event.target.value)} maxLength={300} placeholder="Bookmark title (optional)" />
                <textarea value={pdfViewerText} onChange={(event) => setPdfViewerText(event.target.value)} rows={7} maxLength={50000} placeholder="Paste selected PDF text here..." />
                <button type="button" className="pdf-reader-bookmark-button" onClick={() => savePdfViewerBookmark("pdf_text")} disabled={pdfViewerSaving || !pdfViewerText.trim()}>{pdfViewerSaving ? "Saving..." : "☆ Bookmark Selected Text"}</button>
                {bookmarksError && <p className="pdf-reader-error" role="alert">{bookmarksError}</p>}
                {bookmarksMessage && <p className="pdf-reader-success" role="status">{bookmarksMessage}</p>}
              </aside>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY") {
        setIsPasswordRecovery(true);
      }

      if (event === "SIGNED_OUT") {
        setIsPasswordRecovery(false);
      }

      setUser(session?.user ?? null);
    });

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session check error:", error.message);
      }

      setUser(data?.session?.user ?? null);
      setCheckingSession(false);
    };

    checkSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checkingSession) {
    return (
      <div className="app-loading">
        <span className="brand-mark">s.</span>
        <p>Preparing your study space...</p>
      </div>
    );
  }

  if (isPasswordRecovery) {
    return (
      <ResetPassword
        onSuccess={async () => {
          const { error } = await supabase.auth.signOut();

          if (error) {
            console.error("Could not finish password recovery:", error.message);
            return;
          }

          setIsPasswordRecovery(false);
          setShowAuth(true);
        }}
      />
    );
  }

  if (user) {
    return <Dashboard user={user} />;
  }

  if (showAuth) {
    return <Auth onBack={() => setShowAuth(false)} />;
  }

  return (
    <div className="website">
      <nav className="navbar">
        <a className="brand" href="#">
          <span className="brand-mark">s.</span>
          <span>
            studybuddy<span className="brand-ai">.ai</span>
          </span>
        </a>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <button className="login-btn" onClick={() => setShowAuth(true)}>
            Log in
          </button>

          <button className="nav-cta" onClick={() => setShowAuth(true)}>
            Get started <span>↗</span>
          </button>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="status-dot"></span>
              YOUR STUDY SPACE, REIMAGINED
            </div>

            <h1>
              Make learning
              <br />
              <span>feel effortless.</span>
            </h1>

            <p className="hero-description">
              Your study material, one intelligent space.
              Understand concepts, organise your notes and
              prepare for exams — with a little help from AI.
            </p>

            <div className="hero-actions">
              <button
                className="primary-btn"
                onClick={() => setShowAuth(true)}
              >
                Start learning <span>↗</span>
              </button>

              <a className="text-link" href="#features">
                Explore features <span>↓</span>
              </a>
            </div>

            <div className="hero-note">
              <span>✳</span>
              A smarter way to study, at your own pace.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-topline">
              <span>YOUR STUDY WORKSPACE</span>
              <span className="live-label">● READY TO LEARN</span>
            </div>

            <div className="workspace">
              <div className="workspace-sidebar">
                <div className="mini-brand">s.</div>
                <div className="side-icon active">⌂</div>
                <div className="side-icon">▤</div>
                <div className="side-icon">✳</div>
                <div className="side-icon">▧</div>
                <div className="side-bottom">⚙</div>
              </div>

              <div className="workspace-main">
                <div className="workspace-greeting">
                  <div>
                    <span className="small-label">YOUR STUDY SPACE</span>
                    <h3>Good afternoon.</h3>
                    <p>What would you like to learn today?</p>
                  </div>
                  <div className="avatar">S</div>
                </div>

                <div className="upload-panel">
                  <div className="upload-icon">↑</div>
                  <div>
                    <strong>Drop your study material here</strong>
                    <p>Upload a PDF to get started</p>
                  </div>
                  <span className="upload-arrow">↗</span>
                </div>

                <div className="recent-heading">
                  <strong>Pick up where you left off</strong>
                  <span>View all →</span>
                </div>

                <div className="document-card">
                  <div className="pdf-icon">PDF</div>
                  <div className="document-info">
                    <strong>Introduction to Machine Learning</strong>
                    <span>12 pages · Last studied today</span>
                  </div>
                  <span className="document-menu">···</span>
                </div>

                <div className="document-card">
                  <div className="pdf-icon notes-icon">PDF</div>
                  <div className="document-info">
                    <strong>Data Structures & Algorithms</strong>
                    <span>24 pages · Last studied yesterday</span>
                  </div>
                  <span className="document-menu">···</span>
                </div>

                <div className="workspace-footer">
                  <span>YOUR PROGRESS</span>
                  <span>Small steps add up.</span>
                </div>

                <div className="progress-line">
                  <span></span>
                </div>
              </div>
            </div>

            <div className="floating-note">
              <span className="floating-check">✓</span>
              <div>
                <strong>Summary ready</strong>
                <p>Your notes are waiting.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <span>ONE SPACE FOR EVERYTHING YOU STUDY</span>
          <div>
            <span>PDFs</span>
            <i></i>
            <span>NOTES</span>
            <i></i>
            <span>QUIZZES</span>
            <i></i>
            <span>REVISION</span>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <div>
              <span className="section-label">BUILT FOR BETTER LEARNING</span>
              <h2>
                Everything you need.
                <br />
                <span>Nothing you don't.</span>
              </h2>
            </div>

            <p>
              Spend less time organising your study material
              and more time actually understanding it.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <div className="feature-top">
                  <span className="feature-icon">{feature.icon}</span>
                  <span className="feature-number">{feature.number}</span>
                </div>

                <div>
                  <span className="feature-tag">{feature.tag}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>

                <span className="feature-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-intro">
            <span className="section-label">A SIMPLE WAY TO BEGIN</span>
            <h2>
              From material
              <br />
              to <span>mastery.</span>
            </h2>
            <p>Three simple steps. A more organised way to learn.</p>
          </div>

          <div className="steps">
            <div className="step">
              <span>01</span>
              <div>
                <h3>Bring your material</h3>
                <p>Upload your notes, textbooks or study PDFs.</p>
              </div>
            </div>

            <div className="step">
              <span>02</span>
              <div>
                <h3>Learn your way</h3>
                <p>Get summaries, ask questions and explore concepts.</p>
              </div>
            </div>

            <div className="step">
              <span>03</span>
              <div>
                <h3>Practice and improve</h3>
                <p>Use quizzes and flashcards to strengthen your learning.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="final-cta" id="about">
          <span className="section-label">
            YOUR NEXT STUDY SESSION STARTS HERE
          </span>

          <h2>
            Make every study hour
            <br />
            count.
          </h2>

          <p>Less confusion. Better understanding. More confidence.</p>

          <button
            className="primary-btn"
            onClick={() => setShowAuth(true)}
          >
            Get started <span>↗</span>
          </button>
        </section>
      </main>

      <footer className="footer">        <a className="brand" href="#">
          <span className="brand-mark">s.</span>
          <span>
            studybuddy<span className="brand-ai">.ai</span>
          </span>
        </a>

        <span>Made for curious minds.</span>
        <span>© 2026 Study Buddy AI</span>
        <a href="/privacy_policy.html">Privacy Policy</a>
        <a href="/terms_of_service.html">Terms of Service</a>
      </footer>
    </div>
  );
}

export default App;
