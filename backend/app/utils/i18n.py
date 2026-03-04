"""
Minimal i18n utility for locale detection and message translation.

Locale selection priority:
1. Query parameter ``lang`` (e.g. ``?lang=ru``)
2. ``Accept-Language`` HTTP header (first matching supported language)
3. Fallback to ``ru``
"""

from starlette.requests import Request

SUPPORTED_LOCALES = {"en", "ru", "ky"}
DEFAULT_LOCALE = "ru"

TRANSLATIONS: dict[str, dict[str, str]] = {
    "en": {
        # auth / token
        "invalid_token": "Invalid token",
        "not_authenticated": "Not authenticated",
        "invalid_credentials": "Invalid credentials",
        # user
        "user_not_found": "User not found",
        "user_already_exists": "User already exists",
        "invalid_activation_code": "Invalid activation code",
        "user_activated": "User activated!",
        "successfully_logged_out": "Successfully logged out",
        # permissions
        "admin_required": "Admin privileges required",
        "moderator_required": "Moderator privileges required",
        "moderator_or_admin_required": "Moderator or Admin privileges required",
    },
    "ru": {
        # auth / token
        "invalid_token": "Недействительный токен",
        "not_authenticated": "Не авторизован",
        "invalid_credentials": "Неверные учётные данные",
        # user
        "user_not_found": "Пользователь не найден",
        "user_already_exists": "Пользователь уже существует",
        "invalid_activation_code": "Неверный код активации",
        "user_activated": "Пользователь активирован!",
        "successfully_logged_out": "Успешный выход из системы",
        # permissions
        "admin_required": "Необходимы права администратора",
        "moderator_required": "Необходимы права модератора",
        "moderator_or_admin_required": "Необходимы права модератора или администратора",
    },
    "ky": {
        # auth / token
        "invalid_token": "Жараксыз токен",
        "not_authenticated": "Аутентификация жок",
        "invalid_credentials": "Жараксыз аныктыгын текшерүү маалыматтары",
        # user
        "user_not_found": "Колдонуучу табылган жок",
        "user_already_exists": "Колдонуучу буга чейин катталган",
        "invalid_activation_code": "Жараксыз активдештирүү коду",
        "user_activated": "Колдонуучу активдештирилди!",
        "successfully_logged_out": "Ийгиликтүү чыгуу",
        # permissions
        "admin_required": "Администратордун укуктары талап кылынат",
        "moderator_required": "Модератордун укуктары талап кылынат",
        "moderator_or_admin_required": "Модератордун же администратордун укуктары талап кылынат",
    },
}


def get_locale(request: Request) -> str:
    """Return the best matching supported locale for the given request."""
    # 1. Query parameter ?lang=
    lang = request.query_params.get("lang")
    if lang and lang in SUPPORTED_LOCALES:
        return lang

    # 2. Accept-Language header
    accept_language = request.headers.get("Accept-Language", "")
    for part in accept_language.split(","):
        code = part.strip().split(";")[0].strip().split("-")[0].lower()
        if code in SUPPORTED_LOCALES:
            return code

    # 3. Default fallback
    return DEFAULT_LOCALE


def t(key: str, locale: str, **kwargs: object) -> str:
    """Return the translated string for *key* in *locale*.

    Falls back to DEFAULT_LOCALE, then to *key* itself if not found.
    """
    text = (
        TRANSLATIONS.get(locale, {}).get(key)
        or TRANSLATIONS[DEFAULT_LOCALE].get(key)
        or key
    )
    if kwargs:
        text = text.format(**kwargs)
    return text
