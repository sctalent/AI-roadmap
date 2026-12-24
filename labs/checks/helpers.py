"""Small assertion helpers with messages a learner can act on."""


def expect(actual, expected, label):
    assert actual == expected, f"{label}: expected {expected!r}, got {actual!r}"


def expect_close(actual, expected, label, tolerance=1e-6):
    assert isinstance(actual, (int, float)), f"{label}: expected a number, got {actual!r}"
    assert abs(actual - expected) <= tolerance, f"{label}: expected about {expected:.6g}, got {actual:.6g}"


def expect_raises(error_type, function, label):
    try:
        function()
    except NotImplementedError:
        raise
    except error_type:
        return
    raise AssertionError(f"{label}: expected {error_type.__name__}")
