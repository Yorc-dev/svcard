from sqladmin import Admin, ModelView
from sqladmin.authentication import AuthenticationBackend
from starlette.requests import Request

from app.core.db import engine, AsyncSessionLocal
from app.models.users import Users
from app.models.applications import Application
from app.repositories.users import UserRepository
from app.utils.choices import RoleChoices
from app.utils.jwt import verify_password
from app.utils.i18n import get_locale, t
from decouple import config

# Translated admin model labels keyed by locale
_ADMIN_LABELS: dict[str, dict[str, str]] = {
    "en": {
        "user_name": "User",
        "user_name_plural": "Users",
        "application_name": "Application",
        "application_name_plural": "Applications",
    },
    "ru": {
        "user_name": "Пользователь",
        "user_name_plural": "Пользователи",
        "application_name": "Заявка",
        "application_name_plural": "Заявки",
    },
    "ky": {
        "user_name": "Колдонуучу",
        "user_name_plural": "Колдонуучулар",
        "application_name": "Арыз",
        "application_name_plural": "Арыздар",
    },
}


class AdminAuth(AuthenticationBackend):
    async def login(self, request: Request) -> bool:
        form = await request.form()
        email = form.get("username")
        password = form.get("password")

        if not email or not password:
            return False

        async with AsyncSessionLocal() as session:
            repo = UserRepository(session)
            user = await repo.get_by_email(str(email))

        if not user or not verify_password(str(password), user.password):
            return False

        if user.role != RoleChoices.ADMIN:
            return False

        request.session.update({"admin_user": user.email})
        return True

    async def logout(self, request: Request) -> bool:
        request.session.clear()
        return True

    async def authenticate(self, request: Request) -> bool:
        return bool(request.session.get("admin_user"))


class UsersAdmin(ModelView, model=Users):
    column_list = [Users.id, Users.full_name, Users.email, Users.role, Users.is_active]
    column_searchable_list = [Users.email, Users.full_name]
    column_sortable_list = [Users.id, Users.email, Users.role, Users.is_active]
    name = "User"
    name_plural = "Users"
    icon = "fa-solid fa-user"


class ApplicationAdmin(ModelView, model=Application):
    column_list = [Application.id, Application.first_name, Application.phone_number]
    column_searchable_list = [Application.first_name, Application.phone_number]
    column_sortable_list = [Application.id, Application.first_name]
    name = "Application"
    name_plural = "Applications"
    icon = "fa-solid fa-file"


def create_admin(app) -> Admin:
    admin_secret = config("ADMIN_SECRET_KEY", default=config("SECRET_KEY"))
    authentication_backend = AdminAuth(secret_key=admin_secret)
    admin = Admin(
        app=app,
        engine=engine,
        authentication_backend=authentication_backend,
        base_url="/admin",
    )
    admin.add_view(UsersAdmin)
    admin.add_view(ApplicationAdmin)
    return admin
