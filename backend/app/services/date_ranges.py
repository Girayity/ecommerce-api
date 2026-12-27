from datetime import date, datetime, time, timezone

from fastapi import HTTPException


def utc_date_bounds(
    start: date | None, end: date | None,
) -> tuple[datetime | None, datetime | None]:
    if start is not None and end is not None and start > end:
        raise HTTPException(status_code=422, detail="Başlangıç tarihi bitiş tarihini aşamaz")
    return (
        datetime.combine(start, time.min, timezone.utc) if start is not None else None,
        datetime.combine(end, time.max, timezone.utc) if end is not None else None,
    )
