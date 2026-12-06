import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import styles from "./TrackListSkeleton.module.css";

const ROW_IDS = Array.from({ length: 10 }, (_, index) => index);

export default function TrackListSkeleton() {
  return (
    <SkeletonTheme baseColor="#313131" highlightColor="#3f3f3f">
      <div
        className={styles["list"]}
        role="status"
        aria-label="Загрузка треков"
      >
        {ROW_IDS.map((id) => (
          <div className={styles["row"]} key={id}>
            <div className={styles["title"]}>
              <div className={styles["cover"]}>
                <Skeleton width={51} height={51} />
              </div>
              <Skeleton width={200} height={20} />
            </div>
            <div className={styles["author"]}>
              <Skeleton width={160} height={20} />
            </div>
            <div className={styles["album"]}>
              <Skeleton width={140} height={20} />
            </div>
            <div className={styles["time"]}>
              <Skeleton width={40} height={20} />
            </div>
          </div>
        ))}
      </div>
    </SkeletonTheme>
  );
}
