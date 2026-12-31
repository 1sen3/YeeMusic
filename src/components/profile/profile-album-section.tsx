import { sfPlayCircleFill } from "@bradleyhodges/sfsymbols";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import { CaretLeft24Filled, CaretRight24Filled } from "@fluentui/react-icons";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { YeeButton } from "@/components/yee-button";
import { useContextMenuStore } from "@/lib/store/contextMenuStore/contextMenuStore";
import { usePlayerStore } from "@/lib/store/playerStore/playerStore";
import type { Album } from "@/lib/types";
import { GetThumbnail } from "@/lib/utils";

const SECTION_GAP_PX = 32; // 与容器上的 --section-gap: 2rem 保持一致

function AlbumCoverCard({ album }: { album: Album }) {
	const playList = usePlayerStore((s) => s.playList);
	const openMenu = useContextMenuStore((s) => s.openMenu);

	return (
		<div
			className="flex w-full flex-col gap-3"
			onContextMenu={(e) => {
				e.preventDefault();
				openMenu(e.clientX, e.clientY, "album", album);
			}}
		>
			<div className="group aspect-square w-full overflow-hidden rounded-lg border drop-shadow-md">
				<div className="relative h-full w-full">
					<Link to={`/detail/album?id=${album.id}`} className="cursor-default">
						<img
							className="h-full w-full object-cover transition duration-300"
							src={GetThumbnail(album.picUrl ?? "")}
							alt={`${album.name} 封面`}
						/>
						<div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition duration-300 group-hover:opacity-100">
							<SFIcon
								icon={sfPlayCircleFill}
								className="size-8 transition-all duration-300 hover:scale-110"
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();
									playList(album.id, "album");
								}}
							/>
						</div>
					</Link>
				</div>
			</div>
			<div className="flex w-full flex-col gap-0.5 overflow-hidden">
				<p className="line-clamp-2 w-full select-text font-medium text-sm">
					{album.name}
				</p>
				{album.artists && album.artists.length > 0 && (
					<span className="line-clamp-1 text-foreground/60 text-xs">
						{album.artists.map((ar) => ar.name).join("、")}
					</span>
				)}
			</div>
		</div>
	);
}

export function ProfileAlbumSection({
	title,
	albums,
}: {
	title: string;
	albums: Album[];
}) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [itemsPerPage, setItemsPerPage] = useState(8);
	const [hasOverflow, setHasOverflow] = useState(false);
	const [canScrollPrev, setCanScrollPrev] = useState(false);
	const [canScrollNext, setCanScrollNext] = useState(false);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const updateScrollState = () => {
			const width = container.clientWidth;
			setItemsPerPage(width >= 1760 ? 9 : width >= 1440 ? 8 : 7);

			const maxScrollLeft = container.scrollWidth - container.clientWidth;
			const epsilon = 1;
			setHasOverflow(maxScrollLeft > epsilon);
			setCanScrollPrev(container.scrollLeft > epsilon);
			setCanScrollNext(container.scrollLeft < maxScrollLeft - epsilon);
		};

		updateScrollState();
		const observer = new ResizeObserver(updateScrollState);
		observer.observe(container);
		container.addEventListener("scroll", updateScrollState, { passive: true });
		return () => {
			observer.disconnect();
			container.removeEventListener("scroll", updateScrollState);
		};
	}, [albums.length]);

	const scrollByPage = (direction: 1 | -1) => {
		const container = containerRef.current;
		if (!container) return;
		const pageStride = container.clientWidth + SECTION_GAP_PX;
		const currentPage = Math.round(container.scrollLeft / pageStride);
		container.scrollTo({
			left: (currentPage + direction) * pageStride,
			behavior: "smooth",
		});
	};

	if (albums.length === 0) return null;

	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-3">
					<h2 className="font-medium text-foreground/88 text-sm">{title}</h2>
					<Link
						to="/library/albums"
						className="text-foreground/50 text-xs transition-colors hover:text-foreground/80"
					>
						查看全部
					</Link>
				</div>
				{hasOverflow && (
					<div className="flex items-center gap-2">
						<YeeButton
							variant="ghost"
							icon={<CaretLeft24Filled className="size-3" />}
							className="size-6 rounded-full border! border-border! bg-card text-muted-foreground hover:text-muted-foreground"
							onClick={() => scrollByPage(-1)}
							disabled={!canScrollPrev}
						/>
						<YeeButton
							variant="ghost"
							icon={<CaretRight24Filled className="size-3" />}
							className="size-6 rounded-full border! border-border! bg-card text-muted-foreground hover:text-muted-foreground"
							onClick={() => scrollByPage(1)}
							disabled={!canScrollNext}
						/>
					</div>
				)}
			</div>
			<div
				ref={containerRef}
				className="flex w-full gap-(--section-gap) overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden"
				style={
					{
						"--section-gap": "2rem",
						scrollbarWidth: "none",
						msOverflowStyle: "none",
					} as React.CSSProperties
				}
			>
				{albums.map((album) => (
					<div
						key={album.id}
						className="shrink-0"
						style={{
							flexBasis: `calc((100% - var(--section-gap) * ${itemsPerPage - 1}) / ${itemsPerPage})`,
						}}
					>
						<AlbumCoverCard album={album} />
					</div>
				))}
			</div>
		</div>
	);
}
