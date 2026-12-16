import {
	type ComponentPropsWithoutRef,
	type CSSProperties,
	useMemo,
} from "react";

type Edge = "top" | "bottom" | "left" | "right";

export type ProgressiveBlurProps = {
	/** Edge where the blur is strongest. Fades out moving away from it. */
	edge?: Edge;
	/** Thickness of the blurred region (height for top/bottom, width for left/right). */
	size?: number | string;
	/** Blur radius in px at the strongest edge. */
	maxBlur?: number;
	/** Number of stacked layers. More = smoother, but more GPU work. */
	layers?: number;
	/** Use `fixed` positioning instead of `absolute`. */
	fixed?: boolean;
} & Omit<ComponentPropsWithoutRef<"div">, "children">;

// Mask gradient points toward the strong edge, so the weak layers sit furthest away.
const toEdge: Record<Edge, string> = {
	top: "to top",
	bottom: "to bottom",
	left: "to left",
	right: "to right",
};

export default function ProgressiveBlur({
	edge = "bottom",
	size = 96,
	maxBlur = 16,
	layers = 8,
	fixed = false,
	className,
	style,
	...rest
}: ProgressiveBlurProps) {
	const vertical = edge === "top" || edge === "bottom";

	const layerStyles = useMemo(() => {
		const n = Math.max(2, Math.round(layers));
		const step = 100 / (n + 2);

		return Array.from({ length: n }, (_, i): CSSProperties => {
			// Geometric ramp: weakest layer ~ maxBlur / 2^(n-1), strongest = maxBlur
			const blur = maxBlur / 2 ** (n - 1 - i);
			const a = i * step;
			const b = (i + 1) * step;

			const mask =
				i === n - 1
					? `linear-gradient(${toEdge[edge]}, transparent ${a}%, #000 ${b}%)`
					: `linear-gradient(${toEdge[edge]}, transparent ${a}%, #000 ${b}%, #000 ${(i + 2) * step}%, transparent ${(i + 3) * step}%)`;

			return {
				position: "absolute",
				inset: 0,
				backdropFilter: `blur(${blur}px)`,
				WebkitBackdropFilter: `blur(${blur}px)`,
				maskImage: mask,
				WebkitMaskImage: mask,
			};
		});
	}, [edge, maxBlur, layers]);

	const container: CSSProperties = {
		position: fixed ? "fixed" : "absolute",
		pointerEvents: "none",
		zIndex: 10,
		...(vertical
			? { left: 0, right: 0, [edge]: 0, height: size }
			: { top: 0, bottom: 0, [edge]: 0, width: size }),
		...style,
	};

	return (
		<div aria-hidden className={className} style={container} {...rest}>
			{layerStyles.map((s, i) => (
				<div key={i} style={s} />
			))}
		</div>
	);
}
