from fastapi import Depends, HTTPException, Request, status
from app.services.users import UserService
from app.core.deps import get_current_user
from app.utils.choices import RoleChoices
from app.utils.i18n import get_locale, t

def require_admin(request: Request, current_user=Depends(get_current_user)):
    if current_user.role != RoleChoices.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=t("admin_required", get_locale(request))
        )
    return current_user

def require_moderator(request: Request, current_user=Depends(get_current_user)):
    if current_user.role != RoleChoices.MODERATOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=t("moderator_required", get_locale(request))
        )
    return current_user

def require_moderator_or_admin(request: Request, current_user=Depends(get_current_user)):
    if current_user.role not in (RoleChoices.MODERATOR, RoleChoices.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=t("moderator_or_admin_required", get_locale(request))
        )
    return current_user