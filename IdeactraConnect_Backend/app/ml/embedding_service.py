# Model and heavy ML libraries are imported lazily (inside the functions below)
# rather than at module load time, so importing this module — and therefore
# booting the app — never requires sentence-transformers/scikit-learn to be
# installed, and never triggers a model download until embeddings are
# actually requested.
_model = None


def _get_model():
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer
        _model = SentenceTransformer("all-MiniLM-L6-v2")
    return _model


def generate_embedding(text: str):
    """
    Generate a semantic embedding for text.
    """

    if not text:
        text = ""

    embedding = _get_model().encode(
        text,
        convert_to_numpy=True,
        normalize_embeddings=True,
    )

    return embedding


def calculate_similarity(
    embedding1,
    embedding2,
):
    """
    Calculate cosine similarity between two embeddings.
    """
    from sklearn.metrics.pairwise import cosine_similarity

    similarity = cosine_similarity(
        embedding1.reshape(1, -1),
        embedding2.reshape(1, -1),
    )[0][0]

    return float(similarity)