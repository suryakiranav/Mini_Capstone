import re


class Validators:

    @staticmethod
    def is_valid_email(email: str) -> bool:
        pattern = r"^[\w\.-]+@[\w\.-]+\.\w{2,}$"
        return bool(re.match(pattern, email))

    @staticmethod
    def is_strong_password(password: str) -> bool:
        if len(password) < 8:
            return False
        if not any(c.isdigit() for c in password):
            return False
        if not any(c.isupper() for c in password):
            return False
        return True

    @staticmethod
    def is_valid_tower_id(tower_id: str) -> bool:
        pattern = r"^TWR\d{3,}$"
        return bool(re.match(pattern, tower_id))
