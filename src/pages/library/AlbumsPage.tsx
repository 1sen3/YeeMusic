import { Library24Regular, Search24Filled } from "@fluentui/react-icons";
import Pinyin from "pinyin-match";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { AlbumList } from "@/components/album/album-list";
import { Loading } from "@/components/loading";
import { PinnedBar, usePinned } from "@/components/pinned-bar";
import { Input } from "@/components/ui/input";
import { useTitlebar } from "@/contexts/titlebar-context";
import { getAllUserLikeAlbums } from "@/lib/services/user";
import { useUserStore } from "@/lib/store/userStore/userStore";

function matchesPinyin(text: string, q: string): boolean {
	return text.toLowerCase().includes(q) || !!Pinyin.match(text, q);
}

function AlbumsPageContent() {
	const isLoggedin = useUserStore((s) => s.isLoggedin);
	const albumList = useUserStore((s) => s.albumList);
	const setAlbumList = useUserStore((s) => s.setAlbumList);
	const { setOnRefresh, setIsRefreshing } = useTitlebar();

	const [searchQuery, setSearchQuery] = useState("");
	const sentinelRef = useRef<HTMLDivElement>(null);
	const isPinned = usePinned(sentinelRef);

	const { data, isLoading, isValidating, mutate } = useSWR(
		isLoggedin ? "user-like-albums" : null,
		() => getAllUserLikeAlbums(),
		{
			revalidateOnFocus: false,
			onSuccess: (albums) => {
				setAlbumList(albums);
			},
		},
	);

	useEffect(() => {
		setIsRefreshing(isValidating);
		return () => setIsRefreshing(false);
	}, [isValidating, setIsRefreshing]);

	useEffect(() => {
		if (!isLoggedin) {
			setOnRefresh(null);
			return;
		}
		setOnRefresh(() => {
			mutate();
		});
		return () => setOnRefresh(null);
	}, [isLoggedin, mutate, setOnRefresh]);

	const albums = data ?? albumList;

	const filteredAlbums = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return albums;

		return albums.filter((album) => {
			if (matchesPinyin(album.name ?? "", q)) return true;
			return (
				album.artists?.some((ar) => matchesPinyin(ar.name ?? "", q)) ?? false
			);
		});
	}, [albums, searchQuery]);

	if (!isLoggedin) {
		return (
			<div className="flex h-full w-full items-center justify-center text-foreground/60">
				登录后即可查看收藏的专辑
			</div>
		);
	}

	return (
		<div className="relative flex min-h-full w-full flex-1 flex-col pb-8">
			<div
				ref={sentinelRef}
				aria-hidden="true"
				className="absolute top-4 left-0 h-px w-px"
			/>

			<PinnedBar isPinned={isPinned} title="收藏的专辑">
				<div className="flex w-full items-center justify-between px-8">
					<div className="flex items-baseline gap-3">
						<h1 className="font-bold text-2xl tracking-tight">收藏的专辑</h1>
						<span className="text-foreground/60 text-sm tabular-nums">
							{albums.length} 张
						</span>
					</div>

					<div className="relative flex w-64 items-center">
						<Search24Filled className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							placeholder="搜索专辑或歌手"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="bg-card pl-8"
							containerClassName="w-full rounded-sm"
						/>
					</div>
				</div>
			</PinnedBar>

			<div className="flex w-full flex-1 flex-col px-8">
				{albums.length === 0 && isLoading ? (
					<Loading />
				) : filteredAlbums.length === 0 ? (
					<div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
						<Library24Regular className="size-10 opacity-30" />
						<span className="text-sm">
							{searchQuery.trim() ? "未找到匹配的专辑" : "暂无收藏的专辑"}
						</span>
					</div>
				) : (
					<AlbumList
						albumList={filteredAlbums}
						showArtist={true}
						showDate={false}
					/>
				)}
			</div>
		</div>
	);
}

export default function AlbumsPage() {
	return (
		<Suspense fallback={<Loading />}>
			<AlbumsPageContent />
		</Suspense>
	);
}
