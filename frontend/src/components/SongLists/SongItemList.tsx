import type { SongItemType } from "@/resources/types";
import { SongItemRow } from "./SongItemRow";
import { Pagination } from "./Pagination";

type Props = {
  items: SongItemType[];
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  favoriteIds?: Set<number>;
  showFavorite?: boolean;
  showEdit?: boolean;
  showChannel?: boolean;
};

export function SongItemList({
  items,
  page,
  perPage,
  onPageChange,
  favoriteIds,
  showFavorite = false,
  showEdit = false,
  showChannel = false,
}: Props) {
  const pagination = (
    <Pagination
      page={page}
      perPage={perPage}
      itemCount={items.length}
      onPageChange={onPageChange}
    />
  );

  // An empty page past the first still needs "前へ" to get back.
  if (items.length === 0) {
    return (
      <>
        <p className="text-body-secondary">曲が見つかりませんでした。</p>
        {pagination}
      </>
    );
  }

  return (
    <>
      <div className="table-responsive">
        <table className="table table-hover table-sm align-middle">
          <thead className="table-light">
            <tr>
              {showFavorite && <th scope="col" style={{ width: "2rem" }} />}
              <th scope="col">時間</th>
              <th scope="col" className="song-title-cell">
                曲名
              </th>
              <th scope="col" className="d-none d-md-table-cell">
                アーティスト
              </th>
              {showChannel && <th scope="col">Vtuber</th>}
              <th scope="col" className="d-none d-md-table-cell">
                動画
              </th>
              {showEdit && <th scope="col" className="song-edit-cell" />}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <SongItemRow
                key={item.id}
                item={item}
                showFavorite={showFavorite}
                showEdit={showEdit}
                showChannel={showChannel}
                favorited={favoriteIds?.has(item.id) ?? false}
              />
            ))}
          </tbody>
        </table>
      </div>
      {pagination}
    </>
  );
}
