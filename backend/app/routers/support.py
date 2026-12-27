from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import SupportMessage, SupportThread
from app.schemas import SupportMessageCreate, SupportThreadCreate, SupportThreadRead

router = APIRouter(prefix="/support", tags=["support"])


def thread_view(thread: SupportThread, db: Session) -> SupportThreadRead:
    messages = db.scalars(
        select(SupportMessage).where(SupportMessage.thread_id == thread.id).order_by(SupportMessage.id)
    ).all()
    return SupportThreadRead(id=thread.id, name=thread.name, created_at=thread.created_at,
                             messages=messages)


def find_thread(thread_id: int, db: Session) -> SupportThread:
    thread = db.get(SupportThread, thread_id)
    if thread is None:
        raise HTTPException(status_code=404, detail="Destek görüşmesi bulunamadı")
    return thread


@router.post("/threads", response_model=SupportThreadRead, status_code=201)
def create_thread(data: SupportThreadCreate, db: Session = Depends(get_db)):
    thread = SupportThread(name=data.name)
    db.add(thread)
    db.commit()
    db.refresh(thread)
    return thread_view(thread, db)


@router.get("/threads", response_model=list[SupportThreadRead])
def list_threads(db: Session = Depends(get_db)):
    threads = db.scalars(select(SupportThread).order_by(SupportThread.id.desc())).all()
    return [thread_view(thread, db) for thread in threads]


@router.get("/threads/{thread_id}", response_model=SupportThreadRead)
def get_thread(thread_id: int, db: Session = Depends(get_db)):
    return thread_view(find_thread(thread_id, db), db)


def add_message(thread_id: int, body: str, sender: str, db: Session):
    thread = find_thread(thread_id, db)
    db.add(SupportMessage(thread_id=thread_id, body=body, sender=sender))
    db.commit()
    return thread_view(thread, db)


@router.post("/threads/{thread_id}/messages", response_model=SupportThreadRead, status_code=201)
def send_message(thread_id: int, data: SupportMessageCreate, db: Session = Depends(get_db)):
    return add_message(thread_id, data.body, "customer", db)


@router.post("/threads/{thread_id}/replies", response_model=SupportThreadRead, status_code=201)
def send_reply(thread_id: int, data: SupportMessageCreate, db: Session = Depends(get_db)):
    return add_message(thread_id, data.body, "agent", db)
