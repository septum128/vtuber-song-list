import { useState } from "react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import type { SongItemType } from "@/resources/types";
import { FavoriteButton } from "./FavoriteButton";
import { Modal } from "@/components/Common/Modal";
import { SongDiffList } from "./SongDiffList";
import { SongDiffForm } from "./SongDiffForm";
import { SongTitleCell } from "./SongTitleCell";
import { useSongDiffs } from "@/hooks/useSongDiffs";

type Props = {
  item: SongItemType;
  favorited?: boolean;
  showFavorite?: boolean;
  showEdit?: boolean;
  showChannel?: boolean;
};

function timeToSeconds(time: string): number {
  const parts = time.split(":").map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return parts[0] * 60 + parts[1];
}

function youtubeUrl(videoId: string, time?: string | null): string {
  const base = `https://www.youtube.com/watch?v=${videoId}`;
  if (!time) return base;
  return `${base}&t=${timeToSeconds(time)}`;
}

function EditModal({ item, onClose }: { item: SongItemType; onClose: () => void }) {
  const { data: diffs, isLoading } = useSongDiffs(item.id);

  return (
    <div>
      <h6 className="fw-semibold mb-2">修正履歴</h6>
      {isLoading ? (
        <div className="text-center py-2">
          <span className="spinner-border spinner-border-sm" role="status" />
        </div>
      ) : (
        <SongDiffList diffs={diffs ?? []} />
      )}

      <hr />

      <h6 className="fw-semibold mb-2">修正を提案する</h6>
      <SongDiffForm
        songItemId={item.id}
        defaultValues={{
          time: item.diff.time ?? "",
          title: item.diff.title ?? "",
          author: item.diff.author ?? "",
        }}
        onSuccess={onClose}
      />
    </div>
  );
}

export function SongItemRow({
  item,
  favorited = false,
  showFavorite = false,
  showEdit = false,
  showChannel = false,
}: Props) {
  const { diff, video } = item;
  const [modalOpen, setModalOpen] = useState(false);
  const isActive = item.latest_diff_id != null;
  const publishedAt = format(new Date(video.published_at), "yyyy/MM/dd", {
    locale: ja,
  });

  return (
    <>
      <tr className={isActive ? "" : "text-body-secondary"}>
        {showFavorite && (
          <td className="align-middle text-center" style={{ width: "2rem" }}>
            <FavoriteButton songItemId={item.id} favorited={favorited} />
          </td>
        )}
        <td className="align-middle">
          {diff.time ? (
            <a
              href={youtubeUrl(video.video_id, diff.time)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-decoration-none font-monospace small"
            >
              {diff.time}
            </a>
          ) : (
            <span className="font-monospace small text-body-secondary">—</span>
          )}
        </td>
        <SongTitleCell title={diff.title} author={diff.author} />
        <td className="align-middle small d-none d-md-table-cell">
          {diff.author ?? <span className="text-body-secondary">—</span>}
        </td>
        {showChannel && (
          <td className="align-middle small">{video.channel_custom_name}</td>
        )}
        <td className="align-middle small d-none d-md-table-cell">
          <a
            href={youtubeUrl(video.video_id)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-decoration-none text-body-secondary"
            title={video.title}
          >
            <span className="d-inline-block text-truncate" style={{ maxWidth: "18rem" }}>
              {video.title}
            </span>
          </a>
          <div className="text-body-tertiary" style={{ fontSize: "0.75rem" }}>
            {publishedAt}
          </div>
        </td>
        {showEdit && (
          <td className="align-middle text-center song-edit-cell">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary text-nowrap"
              onClick={() => setModalOpen(true)}
              aria-label="修正を提案"
              title="修正を提案"
            >
              <span className="d-none d-md-inline">修正を提案</span>
              <span className="d-md-none" aria-hidden="true">
                &#x1f4dd;
              </span>
            </button>
          </td>
        )}
      </tr>

      {showEdit && (
        <Modal
          show={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`修正を提案 — ${diff.title ?? "未設定"}`}
        >
          <EditModal item={item} onClose={() => setModalOpen(false)} />
        </Modal>
      )}
    </>
  );
}
