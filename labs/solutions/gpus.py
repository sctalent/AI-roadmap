"""Reference solution. Try labs/gpus.py yourself first.

Lab 10: budget GPU memory and choose a serving configuration from recorded results.

RECORDED is the published concurrency table for Qwen2.5-1.5B-Instruct on an RTX 5080
Laptop GPU with 512 input and 128 output tokens. Times are in milliseconds.
Source: https://github.com/hx-hudson/vLLM-Inference-Benchmark
"""

RECORDED = [
    {"concurrency": 1, "p50_ttft": 51.6, "p99_ttft": 111.5, "p50_tpot": 8.27, "tokens_per_s": 115.4},
    {"concurrency": 4, "p50_ttft": 139.9, "p99_ttft": 218.0, "p50_tpot": 8.53, "tokens_per_s": 420.3},
    {"concurrency": 8, "p50_ttft": 217.3, "p99_ttft": 313.3, "p50_tpot": 9.19, "tokens_per_s": 749.7},
    {"concurrency": 16, "p50_ttft": 364.0, "p99_ttft": 503.6, "p50_tpot": 10.54, "tokens_per_s": 1214.8},
    {"concurrency": 32, "p50_ttft": 445.1, "p99_ttft": 996.2, "p50_tpot": 14.93, "tokens_per_s": 1767.1},
    {"concurrency": 64, "p50_ttft": 1132.5, "p99_ttft": 2020.0, "p50_tpot": 18.78, "tokens_per_s": 2291.4},
]


def weights_gb(parameters, bits):
    """Return the weight size in decimal gigabytes (1 GB = 1e9 bytes)."""
    return parameters * bits / 8 / 1e9


def kv_cache_gb(layers, kv_heads, head_dim, tokens, sequences, bytes_per_value=2):
    """Return the attention cache size in decimal gigabytes.

    Every layer stores one key vector and one value vector per KV head for every cached
    token of every sequence. tokens counts prompt plus generated tokens per sequence.
    """
    return 2 * layers * kv_heads * head_dim * tokens * sequences * bytes_per_value / 1e9


def expected_tokens_per_s(row, output_tokens):
    """Estimate output throughput from latency, as a sanity check on a benchmark table.

    One request takes about p50_ttft + p50_tpot * (output_tokens - 1) milliseconds.
    With a constant number of requests in flight, requests per second is
    concurrency / seconds per request.
    """
    seconds = (row["p50_ttft"] + row["p50_tpot"] * (output_tokens - 1)) / 1000
    return row["concurrency"] / seconds * output_tokens


def choose_configuration(rows, max_p99_ttft):
    """Return the row with the highest throughput whose p99_ttft is within the limit.

    Return None when no row qualifies.
    """
    allowed = [row for row in rows if row["p99_ttft"] <= max_p99_ttft]
    return max(allowed, key=lambda row: row["tokens_per_s"], default=None)
