from __future__ import annotations

import json
import math
import re
from collections import defaultdict
from pathlib import Path

import numpy as np


ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "legislation_2016_2025.json"
OUTPUT_DIR = ROOT / "output"

VALUES = [
    "liberty",
    "equity",
    "dignity",
    "safety",
    "sustainability",
    "transparency",
    "autonomy",
    "prosperity",
    "justice",
]

VALUE_KEYWORDS = {
    "liberty": [
        "freedom",
        "liberty",
        "rights",
        "choice",
        "recognition",
        "marriage",
        "consumer protections",
    ],
    "equity": [
        "underserved",
        "fair",
        "equality",
        "same-sex",
        "interracial",
        "child support",
        "state and local",
    ],
    "dignity": [
        "dignity",
        "mental health",
        "reentry",
        "human",
        "respect",
        "nonconsensual",
        "intimate",
    ],
    "safety": [
        "safety",
        "public safety",
        "health",
        "pandemic",
        "vaccination",
        "air safety",
        "detention",
        "crime",
    ],
    "sustainability": [
        "climate",
        "conservation",
        "environment",
        "energy",
        "resilience",
        "public lands",
        "water",
        "emissions",
    ],
    "transparency": [
        "interoperability",
        "regulation",
        "budget",
        "enforcement",
        "consumer protections",
        "management",
        "standing",
    ],
    "autonomy": [
        "choice",
        "reentry",
        "recognition",
        "states",
        "local",
        "platforms",
        "remove",
    ],
    "prosperity": [
        "growth",
        "investment",
        "business",
        "economic",
        "jobs",
        "manufacturing",
        "infrastructure",
        "competitiveness",
        "innovation",
    ],
    "justice": [
        "justice",
        "sentencing",
        "prison",
        "detention",
        "recognition",
        "legal",
        "rights",
        "due process",
    ],
}


def load_records() -> list[dict]:
    with DATA_PATH.open() as handle:
        return json.load(handle)


def count_keyword_hits(text: str, keyword: str) -> int:
    pattern = r"\b" + re.escape(keyword.lower()) + r"\b"
    return len(re.findall(pattern, text.lower()))


def value_vector(text: str) -> dict[str, float]:
    scores = {value: 1.0 for value in VALUES}
    for value, keywords in VALUE_KEYWORDS.items():
        for keyword in keywords:
            scores[value] += count_keyword_hits(text, keyword)
    total = sum(scores.values())
    return {value: scores[value] / total for value in VALUES}


def vectors_by_year(records: list[dict]) -> dict[int, list[np.ndarray]]:
    grouped: dict[int, list[np.ndarray]] = defaultdict(list)
    for record in records:
        text = f"{record['title']}. {record['summary']}"
        vector = value_vector(text)
        record["value_vector"] = vector
        grouped[record["year"]].append(np.array([vector[value] for value in VALUES], dtype=float))
    return grouped


def year_centroids(grouped: dict[int, list[np.ndarray]]) -> dict[int, np.ndarray]:
    return {year: np.mean(vectors, axis=0) for year, vectors in grouped.items()}


def radical_distance_sq(point: np.ndarray, ideal_center: np.ndarray) -> float:
    diff = point - ideal_center
    return float(np.dot(diff, diff))


def pca_2d(matrix: np.ndarray) -> np.ndarray:
    centered = matrix - matrix.mean(axis=0, keepdims=True)
    covariance = np.cov(centered, rowvar=False)
    eigenvalues, eigenvectors = np.linalg.eigh(covariance)
    order = np.argsort(eigenvalues)[::-1][:2]
    return centered @ eigenvectors[:, order]


def top_values(vector: np.ndarray, count: int = 3) -> list[str]:
    order = np.argsort(vector)[::-1][:count]
    return [VALUES[index] for index in order]


def escape_xml(text: str) -> str:
    return (
        text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    )


def color_for_value(value: float, max_value: float) -> str:
    ratio = 0.0 if max_value == 0 else value / max_value
    red = int(245 - 120 * ratio)
    green = int(248 - 20 * ratio)
    blue = int(250 - 170 * ratio)
    return f"rgb({red},{green},{blue})"


def write_heatmap(years: list[int], matrix: np.ndarray) -> Path:
    cell_w = 86
    cell_h = 40
    left = 130
    top = 70
    width = left + cell_w * len(years) + 40
    height = top + cell_h * len(VALUES) + 60
    max_value = float(matrix.max())

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        '<rect width="100%" height="100%" fill="white"/>',
        '<text x="20" y="32" font-size="22" font-family="Helvetica, Arial, sans-serif">Yearly Value Architecture of Representative U.S. Legislation</text>',
    ]

    for col, year in enumerate(years):
        x = left + col * cell_w + cell_w / 2
        parts.append(
            f'<text x="{x}" y="{top - 14}" text-anchor="middle" font-size="12" font-family="Helvetica, Arial, sans-serif">{year}</text>'
        )

    for row, value_name in enumerate(VALUES):
        y = top + row * cell_h + cell_h / 2
        parts.append(
            f'<text x="{left - 10}" y="{y + 4}" text-anchor="end" font-size="12" font-family="Helvetica, Arial, sans-serif">{escape_xml(value_name)}</text>'
        )
        for col, _year in enumerate(years):
            value = float(matrix[col, row])
            x = left + col * cell_w
            y_box = top + row * cell_h
            fill = color_for_value(value, max_value)
            parts.append(
                f'<rect x="{x}" y="{y_box}" width="{cell_w - 2}" height="{cell_h - 2}" fill="{fill}" stroke="#d0d7de" />'
            )
            parts.append(
                f'<text x="{x + cell_w / 2 - 1}" y="{y_box + cell_h / 2 + 4}" text-anchor="middle" font-size="11" font-family="Helvetica, Arial, sans-serif">{value:.2f}</text>'
            )

    parts.append("</svg>")
    path = OUTPUT_DIR / "yearly_value_heatmap.svg"
    path.write_text("\n".join(parts))
    return path


def write_geometry_plot(years: list[int], matrix: np.ndarray, centroids: dict[int, np.ndarray]) -> Path:
    coords = pca_2d(matrix)
    width = 900
    height = 700
    padding = 80

    x_vals = coords[:, 0]
    y_vals = coords[:, 1]
    x_min, x_max = float(x_vals.min()), float(x_vals.max())
    y_min, y_max = float(y_vals.min()), float(y_vals.max())

    def scale_x(value: float) -> float:
        spread = x_max - x_min or 1.0
        return padding + (value - x_min) / spread * (width - 2 * padding)

    def scale_y(value: float) -> float:
        spread = y_max - y_min or 1.0
        return height - padding - (value - y_min) / spread * (height - 2 * padding)

    path_points = " ".join(f"{scale_x(float(x))},{scale_y(float(y))}" for x, y in coords)
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
        '<rect width="100%" height="100%" fill="white"/>',
        '<text x="20" y="34" font-size="24" font-family="Helvetica, Arial, sans-serif">Nullstellensatz Zero-Set Geometry by Legislative Year</text>',
        f'<line x1="{padding}" y1="{height - padding}" x2="{width - padding}" y2="{height - padding}" stroke="#999" />',
        f'<line x1="{padding}" y1="{padding}" x2="{padding}" y2="{height - padding}" stroke="#999" />',
        f'<polyline fill="none" stroke="#2b6cb0" stroke-width="2" points="{path_points}" />',
        f'<text x="{width / 2}" y="{height - 24}" text-anchor="middle" font-size="14" font-family="Helvetica, Arial, sans-serif">principal axis 1</text>',
        f'<text x="26" y="{height / 2}" transform="rotate(-90 26,{height / 2})" text-anchor="middle" font-size="14" font-family="Helvetica, Arial, sans-serif">principal axis 2</text>',
    ]

    for year, (x_coord, y_coord) in zip(years, coords):
        sx = scale_x(float(x_coord))
        sy = scale_y(float(y_coord))
        dominant = ", ".join(top_values(centroids[year], 2))
        parts.append(f'<circle cx="{sx}" cy="{sy}" r="7" fill="#d94841" />')
        parts.append(
            f'<text x="{sx + 10}" y="{sy - 10}" font-size="12" font-family="Helvetica, Arial, sans-serif">{year}: {escape_xml(dominant)}</text>'
        )

    parts.append("</svg>")
    path = OUTPUT_DIR / "yearly_zero_set_geometry.svg"
    path.write_text("\n".join(parts))
    return path


def write_report(
    records: list[dict],
    years: list[int],
    centroids: dict[int, np.ndarray],
    grouped: dict[int, list[np.ndarray]],
) -> Path:
    by_year_records: dict[int, list[dict]] = defaultdict(list)
    for record in records:
        by_year_records[record["year"]].append(record)

    lines = []
    lines.append("# U.S. Legislation Nullstellensatz Report")
    lines.append("")
    lines.append("This report implements a nullstellensatz-inspired model using the nine-value space defined in the chat:")
    lines.append(", ".join(VALUES) + ".")
    lines.append("")
    lines.append("Each year is modeled as an ideal generated by linear constraints of the form `(x_i - w_i)`, where `w_i` is the yearly value centroid inferred from representative enacted laws.")
    lines.append("")

    previous_year = None
    previous_centroid = None
    for year in years:
        centroid = centroids[year]
        lines.append(f"## {year}")
        lines.append("")
        lines.append("Representative laws:")
        for record in by_year_records[year]:
            lines.append(
                f"- {record['title']} ({record['bill']}, P.L. {record['public_law']})"
            )
        lines.append("")
        weights = ", ".join(f"{value}={centroid[index]:.3f}" for index, value in enumerate(VALUES))
        lines.append(f"Year ideal generators: `{weights}`")
        lines.append("")
        cohesion = [
            math.sqrt(radical_distance_sq(point, centroid))
            for point in grouped[year]
        ]
        lines.append(
            f"Mean law-to-year radical residual: `{np.mean(cohesion):.4f}`"
        )
        lines.append(
            f"Dominant values: `{', '.join(top_values(centroid, 3))}`"
        )
        if previous_year is not None and previous_centroid is not None:
            drift = math.sqrt(radical_distance_sq(centroid, previous_centroid))
            lines.append(
                f"Nullstellensatz drift from {previous_year} to {year}: `{drift:.4f}`"
            )
        lines.append("")
        previous_year = year
        previous_centroid = centroid

    lines.append("## Sources")
    lines.append("")
    for record in records:
        lines.append(f"- [{record['title']}]({record['source_url']})")

    path = OUTPUT_DIR / "report.md"
    path.write_text("\n".join(lines))
    return path


def main() -> None:
    OUTPUT_DIR.mkdir(exist_ok=True)
    records = load_records()
    grouped = vectors_by_year(records)
    centroids = year_centroids(grouped)
    years = sorted(centroids)
    matrix = np.array([centroids[year] for year in years])

    heatmap_path = write_heatmap(years, matrix)
    geometry_path = write_geometry_plot(years, matrix, centroids)
    report_path = write_report(records, years, centroids, grouped)

    print("Generated:")
    print(heatmap_path)
    print(geometry_path)
    print(report_path)


if __name__ == "__main__":
    main()
