from helpers import expect, expect_close


def check_weights(lab):
    """7 billion FP16 parameters need about 14 GB"""
    expect_close(lab.weights_gb(7e9, 16), 14.0, "FP16 size")
    expect_close(lab.weights_gb(7e9, 4), 3.5, "4-bit size")


def check_cache(lab):
    """the cache grows with tokens and with sequences"""
    # Qwen2.5-1.5B: 28 layers, 2 KV heads of dimension 128, 16-bit values.
    expect_close(lab.kv_cache_gb(28, 2, 128, 1, 1), 28672e-9, "one token", 1e-12)
    expect_close(lab.kv_cache_gb(28, 2, 128, 640, 32), 0.587203, "32 sequences of 640 tokens", 1e-6)
    expect_close(lab.kv_cache_gb(28, 2, 128, 640, 32, 1), 0.293601, "the same cache with 8-bit values", 1e-6)


def check_sanity(lab):
    """latency and throughput in the recorded table agree within 5%"""
    for row in lab.RECORDED:
        estimate = lab.expected_tokens_per_s(row, 128)
        error = abs(estimate - row["tokens_per_s"]) / row["tokens_per_s"]
        assert error < 0.05, f"concurrency {row['concurrency']}: estimated {estimate:.1f} tokens/s, " \
            f"recorded {row['tokens_per_s']}"


def check_estimate(lab):
    """the first token is covered by TTFT, so only the remaining tokens use TPOT"""
    row = {"concurrency": 2, "p50_ttft": 100.0, "p50_tpot": 100.0}
    expect_close(lab.expected_tokens_per_s(row, 10), 20.0, "2 requests in flight, 10 tokens in 1 second each")


def check_choice(lab):
    """the latency limit is applied before throughput is compared"""
    for limit, concurrency in ((1000, 32), (996.2, 32), (500, 8), (5000, 64)):
        row = lab.choose_configuration(lab.RECORDED, limit)
        assert row, f"a configuration meets {limit} ms"
        expect(row["concurrency"], concurrency, f"concurrency within {limit} ms")
    expect(lab.choose_configuration(lab.RECORDED, 50), None, "choice within 50 ms")
