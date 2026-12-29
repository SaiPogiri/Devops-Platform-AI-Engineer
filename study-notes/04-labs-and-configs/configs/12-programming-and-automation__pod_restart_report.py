#!/usr/bin/env python3
"""Parse `kubectl get pods -A -o json` from stdin and report restarting containers."""

import argparse
import json
import sys
from typing import Any


def find_restarting_pods(payload: dict[str, Any], threshold: int) -> list[dict[str, Any]]:
    flagged: list[dict[str, Any]] = []
    for item in payload.get("items", []):
        meta = item.get("metadata", {})
        status = item.get("status", {})
        namespace = meta.get("namespace", "default")
        pod_name = meta.get("name", "unknown")

        for cs in status.get("containerStatuses", []):
            restarts = int(cs.get("restartCount", 0))
            if restarts >= threshold:
                last_reason = (
                    cs.get("lastState", {}).get("terminated", {}).get("reason")
                    or cs.get("state", {}).get("waiting", {}).get("reason")
                    or "Unknown"
                )
                flagged.append(
                    {
                        "namespace": namespace,
                        "pod": pod_name,
                        "container": cs.get("name", "unknown"),
                        "restarts": restarts,
                        "reason": last_reason,
                    }
                )
    return sorted(flagged, key=lambda row: row["restarts"], reverse=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Report Kubernetes pods above a restart threshold.")
    parser.add_argument("--threshold", type=int, default=3, help="Minimum restart count to flag.")
    args = parser.parse_args()

    try:
        raw = sys.stdin.read()
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        print(json.dumps({"error": f"Invalid JSON on stdin: {exc}"}), file=sys.stderr)
        return 2

    results = find_restarting_pods(data, args.threshold)
    print(json.dumps({"threshold": args.threshold, "flaggedCount": len(results), "pods": results}, indent=2))
    return 1 if results else 0


if __name__ == "__main__":
    raise SystemExit(main())
