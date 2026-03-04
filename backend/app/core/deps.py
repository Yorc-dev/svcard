from fastapi import Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.db import get_db
from app.repositories.users import UserRepository
from app.utils.jwt import SECRET_KEY, ALGORITHM
from app.utils.i18n import get_locale, t

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

async def get_current_user(
    request: Request,
    token: str = Depends(oauth2_scheme),
    session: AsyncSession = Depends(get_db)
):
    locale = get_locale(request)
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
    except JWTError:
        raise HTTPException(status_code=401, detail=t("invalid_token", locale))

    repo = UserRepository(session)
    user = await repo.get_by_email(email)
    if not user:
        raise HTTPException(status_code=401, detail=t("user_not_found", locale))

    return user