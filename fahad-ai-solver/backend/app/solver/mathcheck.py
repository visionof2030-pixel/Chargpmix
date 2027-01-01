"""Safe arithmetic evaluator used to re-check the model's calculations (no eval())."""
from __future__ import annotations

import ast
import math
import operator

_BIN = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
        ast.Div: operator.truediv, ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod}
_UNARY = {ast.UAdd: operator.pos, ast.USub: operator.neg}
_CONSTS = {"pi": math.pi, "e": math.e}


def _factorial(n: float) -> float:
    if n < 0 or n > 170 or n != int(n):
        raise ValueError("factorial out of range")
    return float(math.factorial(int(n)))


def _comb(n: float, k: float) -> float:
    if not (0 <= k <= n <= 1000 and n == int(n) and k == int(k)):
        raise ValueError("comb out of range")
    return float(math.comb(int(n), int(k)))


_FUNCS = {"sqrt": math.sqrt, "abs": abs, "round": round, "floor": math.floor, "ceil": math.ceil,
          "sin": math.sin, "cos": math.cos, "tan": math.tan, "asin": math.asin, "acos": math.acos,
          "atan": math.atan, "radians": math.radians, "degrees": math.degrees, "log": math.log,
          "log10": math.log10, "log2": math.log2, "exp": math.exp, "gcd": math.gcd,
          "factorial": _factorial, "comb": _comb, "min": min, "max": max}


def evaluate(expression: str) -> float:
    if len(expression) > 300:
        raise ValueError("expression too long")
    expression = expression.replace("^", "**").replace("×", "*").replace("÷", "/").replace("−", "-")

    def walk(node: ast.AST) -> float:
        if isinstance(node, ast.Expression):
            return walk(node.body)
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            return float(node.value) if abs(node.value) > 2**53 else node.value
        if isinstance(node, ast.BinOp):
            left, right = walk(node.left), walk(node.right)
            if isinstance(node.op, ast.Pow):
                if abs(right) > 1000 or abs(left) > 1e100:
                    raise ValueError("power too large")
                return float(left) ** right
            if type(node.op) in _BIN:
                return _BIN[type(node.op)](left, right)
        if isinstance(node, ast.UnaryOp) and type(node.op) in _UNARY:
            return _UNARY[type(node.op)](walk(node.operand))
        if isinstance(node, ast.Name) and node.id in _CONSTS:
            return _CONSTS[node.id]
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in _FUNCS and not node.keywords:
            args = [walk(a) for a in node.args]
            if node.func.id == "gcd":
                args = [int(a) for a in args]
            return _FUNCS[node.func.id](*args)
        raise ValueError(f"unsupported expression element: {type(node).__name__}")

    value = walk(ast.parse(expression, mode="eval"))
    if isinstance(value, complex) or not math.isfinite(value):
        raise ValueError("not a finite real number")
    return float(value)


def close(a: float, b: float) -> bool:
    return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-6)
