# =============================================================================
# utils/storage_service.py
# File-storage abstraction for user-uploaded images (avatars/banners).
#
# Uses Azure Blob Storage when AZURE_STORAGE_CONNECTION_STRING is configured,
# so uploads survive redeploys/restarts — Azure Web App's local filesystem is
# not durable across deployments, which is why previously uploaded avatars
# would silently disappear. Falls back to local disk under uploads/ when no
# connection string is set, so local development keeps working unchanged.
# =============================================================================

import os
import uuid
import shutil
import logging
from typing import BinaryIO

logger = logging.getLogger(__name__)

AZURE_STORAGE_CONNECTION_STRING = os.getenv("AZURE_STORAGE_CONNECTION_STRING")
AZURE_STORAGE_CONTAINER = os.getenv("AZURE_STORAGE_CONTAINER", "uploads")

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")


def is_cloud_storage_configured() -> bool:
    return bool(AZURE_STORAGE_CONNECTION_STRING)


def _upload_to_azure(file_obj: BinaryIO, blob_name: str, content_type: str) -> str:
    from azure.core.exceptions import ResourceExistsError
    from azure.storage.blob import BlobServiceClient, ContentSettings, PublicAccess

    service_client = BlobServiceClient.from_connection_string(AZURE_STORAGE_CONNECTION_STRING)
    container_client = service_client.get_container_client(AZURE_STORAGE_CONTAINER)

    try:
        container_client.create_container(public_access=PublicAccess.BLOB)
    except ResourceExistsError:
        pass
    except Exception as exc:
        # Storage account may have "allow public access" disabled — container
        # still gets created (private), but the blob URL below won't be
        # publicly readable until that account setting is enabled.
        logger.warning(f"STORAGE: Could not set container public access: {exc}")
        try:
            container_client.create_container()
        except ResourceExistsError:
            pass

    blob_client = container_client.get_blob_client(blob_name)
    blob_client.upload_blob(
        file_obj,
        overwrite=True,
        content_settings=ContentSettings(content_type=content_type),
    )
    return blob_client.url


def _upload_to_local_disk(file_obj: BinaryIO, subfolder: str, filename: str) -> str:
    folder = os.path.join(UPLOAD_DIR, subfolder)
    os.makedirs(folder, exist_ok=True)
    filepath = os.path.join(folder, filename)
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file_obj, buffer)
    return f"/static/{subfolder}/{filename}"


def save_image(file_obj: BinaryIO, subfolder: str, original_filename: str, content_type: str) -> str:
    """
    Persists an uploaded image and returns a publicly accessible URL.

    subfolder groups uploads by purpose, e.g. "avatars" or "banners".
    Raises on failure — callers should translate to an HTTP error response.
    """
    ext = os.path.splitext(original_filename or "")[1] or ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"

    if is_cloud_storage_configured():
        try:
            blob_name = f"{subfolder}/{filename}"
            return _upload_to_azure(file_obj, blob_name, content_type)
        except Exception as exc:
            logger.error(f"STORAGE: Azure Blob upload failed, falling back to local disk: {exc}")
            file_obj.seek(0)

    return _upload_to_local_disk(file_obj, subfolder, filename)
