class ApplicationNotFound(Exception):
    """Raised when an application does not exist."""
    pass


class InvalidTransition(Exception):
    """Raised when a status transition is not allowed."""
    pass


class ApplicationNotEditable(Exception):
    """Raised when trying to edit a non-editable application."""
    pass


class CommentRequired(Exception):
    """Raised when a reviewer comment is required but missing."""
    pass