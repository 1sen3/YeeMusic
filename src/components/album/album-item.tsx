import { Album } from "@/lib/types";
import { GetThumbnail, cn, formateDate } from "@/lib/utils";
import { usePlayerStore } from "@/lib/store/playerStore/playerStore";
import { Link } from "react-router-dom";
import { useContextMenuStore } from "@/lib/store/contextMenuStore/contextMenuStore";
import SFIcon from "@bradleyhodges/sfsymbols-react";
import { sfPlayCircleFill } from "@bradleyhodges/sfsymbols";
export function AlbumItem({
  album,
  showArtist,
  showDate,
}: {
  album: Album;
  showArtist: boolean;
  showDate: boolean;
}) {
  const playList = usePlayerStore((s) => s.playList);
  const openMenu = useContextMenuStore((s) => s.openMenu);
  return (
    <div
      className="w-32 flex flex-col gap-4"
      onContextMenu={(e) => {
        e.preventDefault();
        openMenu(e.clientX, e.clientY, "album", album);
      }}
    >
      <div className="size-32 rounded-md overflow-hidden relative border-border border group ">
        <Link to={`/detail/album?id=${album.id}`} className="cursor-default">
          <img
            src={GetThumbnail(album.picUrl ?? "")}
            alt={`${album.name} Cover`}
            loading="lazy"
            className="group-hover:brightness-60 transition-all duration-300 object-cover"
          />
        </Link>
        <div
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
            "opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          )}
        >
          <SFIcon
            icon={sfPlayCircleFill}
            className="hover:scale-110 transition-all duration-300 size-10 text-white drop-shadow-md"
            onClick={() => playList(album.id, "album")}
          />
        </div>
      </div>
      <div className="flex flex-col">
        <span className="font-semibold line-clamp-1 text-sm select-text">
          {album.name}
        </span>
        {showArtist && (
          <div className="line-clamp-1">
            {album.artists?.map((ar, index) => (
              <Link
                to={`/detail/artist?id=${ar.id}`}
                key={`${ar.id}-${index}`}
                className="text-foreground/60 hover:text-foreground/80 text-sm"
              >
                {ar.name}
                {index !== album.artists!.length - 1 && "、"}
              </Link>
            ))}
          </div>
        )}
        {showDate && (
          <span className="text-foreground/60 text-xs select-text">
            {formateDate(album.publishTime!)}
          </span>
        )}
      </div>
    </div>
  );
}
