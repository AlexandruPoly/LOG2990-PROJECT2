from pydantic import create_model
from typing import Type, Optional, Any, get_origin
from sqlalchemy.types import JSON
from sqlalchemy.dialects.postgresql import ARRAY

def sqlalchemy_to_pydantic(model: Type, exclude=None, json_type_overrides=None):
    """
    Crée un modèle Pydantic à partir d'un modèle SQLAlchemy.
    
    Args:
        model: Le modèle SQLAlchemy
        exclude: Liste des colonnes à exclure
        json_type_overrides: Dict pour spécifier les types des colonnes JSON
                           ex: {'data': list[int], 'metadata': dict}
    """
    exclude = exclude or []
    json_type_overrides = json_type_overrides or {}
    fields = {}
    
    for col in model.__table__.columns:
        if col.name in exclude:
            continue
        
        # Gestion spéciale pour JSON
        if isinstance(col.type, JSON):
            if col.name in json_type_overrides:
                py_type = json_type_overrides[col.name]
            else:
                py_type = Any  # Par défaut, JSON est typé comme Any

        elif hasattr(col.type, 'item_type'):
            item_type = getattr(col.type.item_type, 'python_type', Any)
            py_type = list[item_type]
        else:
            py_type = getattr(col.type, 'python_type', str)
        
        # Gestion du nullable
        if col.nullable:
            py_type = Optional[py_type]
        
        fields[col.name] = (py_type, ... if not col.nullable else None)
    
    return create_model(f"{model.__name__}Schema", **fields)