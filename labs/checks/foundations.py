from helpers import expect, expect_close

DATA = [(0.0, 1.0), (1.0, 3.0), (2.0, 5.0), (3.0, 7.0)]  # y = 2x + 1


def check_cosine(lab):
    """cosine similarity depends on direction, not length"""
    expect_close(lab.cosine_similarity([1, 2], [2, 4]), 1.0, "same direction")
    expect_close(lab.cosine_similarity([1, 0], [0, 3]), 0.0, "right angle")
    expect_close(lab.cosine_similarity([1, 1], [-2, -2]), -1.0, "opposite direction")


def check_loss(lab):
    """the loss is the average squared error"""
    expect_close(lab.loss(2, 1, DATA), 0.0, "loss of the true line")
    expect_close(lab.loss(0, 0, DATA), 21.0, "loss at zero")


def check_gradients(lab):
    """your gradients match a numerical estimate"""
    step = 1e-5
    for weight, bias in ((0.0, 0.0), (1.5, -2.0)):
        slopes = lab.gradients(weight, bias, DATA)
        estimates = (
            (lab.loss(weight + step, bias, DATA) - lab.loss(weight - step, bias, DATA)) / (2 * step),
            (lab.loss(weight, bias + step, DATA) - lab.loss(weight, bias - step, DATA)) / (2 * step),
        )
        for name, slope, estimate in zip(("weight", "bias"), slopes, estimates):
            expect_close(slope, estimate, f"{name} gradient at ({weight}, {bias})", 1e-4)


def check_training(lab):
    """training recovers the line and the loss goes down"""
    weight, bias, history = lab.train(DATA, 0.1, 500)
    expect_close(weight, 2.0, "weight", 1e-3)
    expect_close(bias, 1.0, "bias", 1e-3)
    expect(len(history), 500, "history length")
    expect_close(history[0], 21.0, "first loss")
    assert history[-1] < 1e-6, f"the final loss should be near zero, got {history[-1]:.6g}"


def check_divergence(lab):
    """a learning rate that is too large makes the loss grow"""
    history = lab.train(DATA, 0.5, 20)[2]
    assert history[-1] > history[0], "with learning rate 0.5 the loss should increase"
