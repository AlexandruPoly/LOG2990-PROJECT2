from pydantic import create_model
from typing import Type

def sqlalchemy_to_pydantic(model: Type, exclude=None):
    """
    Crée un modèle Pydantic à partir d'un modèle SQLAlchemy.
    """
    exclude = exclude or []
    fields = {}
    for col in model.__table__.columns:
        if col.name in exclude:
            continue
        py_type = getattr(col.type, 'python_type', str)
        if col.nullable:
            from typing import Optional
            py_type = Optional[py_type]
        fields[col.name] = (py_type, ...)
    return create_model(f"{model.__name__}Schema", **fields)
