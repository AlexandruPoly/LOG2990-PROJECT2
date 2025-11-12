from pydantic import create_model
from typing import Type, Optional, Any
from sqlalchemy.types import JSON


def sqlalchemy_to_pydantic(model: Type, exclude=None,
                           json_type_overrides=None):
    exclude = exclude or []
    json_type_overrides = json_type_overrides or {}
    fields = {}

    for col in model.__table__.columns:
        if col.name in exclude:
            continue

        if isinstance(col.type, JSON):
            if col.name in json_type_overrides:
                py_type = json_type_overrides[col.name]
            else:
                py_type = Any

        elif hasattr(col.type, 'item_type'):
            item_type = getattr(col.type.item_type, 'python_type', Any)
            py_type = list[item_type]
        else:
            py_type = getattr(col.type, 'python_type', str)

        if col.nullable:
            py_type = Optional[py_type]

        fields[col.name] = (py_type, ... if not col.nullable else None)

    return create_model(f"{model.__name__}Schema", **fields)
