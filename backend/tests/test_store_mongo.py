"""MongoDB store against a real cluster. Skipped unless MONGODB_URI is set.

Run with: set "MONGODB_URI=..." then pytest tests/test_store_mongo.py
Writes one temporary document and deletes it at the end.
"""

from __future__ import annotations

import uuid

import pytest

from app.config import settings
from app.service import ahmed_record
from app.store import MongoStore

pytestmark = pytest.mark.skipif(not settings.mongodb_uri, reason="MONGODB_URI not set")


def test_save_then_read_back_then_cleanup() -> None:
    store = MongoStore(settings.mongodb_uri, settings.mongodb_db)
    temp_id = f"test-{uuid.uuid4().hex[:8]}"
    record = ahmed_record().model_copy(update={"id": temp_id})
    try:
        store.save_project(record)
        loaded = store.get_project(temp_id)
        assert loaded is not None
        assert loaded.id == temp_id
        assert loaded.model_dump(mode="json") == record.model_dump(mode="json")
        assert temp_id in {p.id for p in store.list_projects()}
    finally:
        store._projects.delete_one({"_id": temp_id})
