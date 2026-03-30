class TelecomBaseException(Exception):
    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


class NotFoundException(TelecomBaseException):
    pass


class DuplicateResourceException(TelecomBaseException):
    pass


class UnauthorizedException(TelecomBaseException):
    pass


class InvalidOperationException(TelecomBaseException):
    pass


class ValidationException(TelecomBaseException):
    pass
