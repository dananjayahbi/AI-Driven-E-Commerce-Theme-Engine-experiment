import jsonschema
from typing import List, Dict, Any


def validate_against_schema(json_config: dict, schema: dict) -> List[Dict[str, Any]]:
    """
    Validate json_config against schema locally.
    Returns list of error dicts with path, message, received_value.
    Returns empty list if valid.
    """
    errors = []
    try:
        validator = jsonschema.Draft7Validator(schema)
        for error in validator.iter_errors(json_config):
            path = '.'.join(str(p) for p in error.absolute_path) or 'root'
            errors.append({
                "path": path,
                "message": error.message,
                "received_value": error.instance if not isinstance(error.instance, dict) else str(error.instance)[:200]
            })
    except Exception as e:
        errors.append({
            "path": "root",
            "message": f"Validation error: {str(e)}",
            "received_value": None
        })
    return errors
