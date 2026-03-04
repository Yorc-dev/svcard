from fastapi import HTTPException, status

from typing import List

from app.repositories.users import UserRepository
from app.utils.jwt import hash_password, verify_password, create_access_token
from app.utils.email import send_activation_email
from app.models.users import Users
from app.utils.i18n import t, DEFAULT_LOCALE

class UserService:

    def __init__(self, repository: UserRepository):
        self.repository = repository

    async def register(self, full_name: str, email: str, password: str, tin: str, locale: str = DEFAULT_LOCALE):
        existing_user = await self.repository.get_by_email(email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=t("user_already_exists", locale)
            )

        hashed = hash_password(password)
        user = await self.repository.create(full_name, email, hashed, tin)
        # await send_activation_email(user.email, user.activation_code)
        token = create_access_token({"sub": user.email})
        return token
    
    async def confirm_user(self, activation_code: str) -> bool:
        return await self.repository.activate_user(activation_code)

    async def login(self, email: str, password: str, locale: str = DEFAULT_LOCALE):
        user = await self.repository.get_by_email(email)
        if not user or not verify_password(password, user.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=t("invalid_credentials", locale)
            )

        token = create_access_token({"sub": user.email})
        return token
    

    async def get_user(self, user_id: int) -> Users:
        user = await self.repository.get_by_id(user_id)
        if not user:
            raise ValueError("User not found")
        return user

    async def list_users(self, skip: int = 0, limit: int = 100) -> List[Users]:
        return await self.repository.list_users(skip=skip, limit=limit)