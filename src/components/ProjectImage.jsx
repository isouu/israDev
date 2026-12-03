import { useEffect, useState } from "react";
import {
  downloadProjectImage,
  isSupabaseStoragePath,
} from "../lib/projectRepository";

export default function ProjectImage({
  imageUrl,
  alt,
  className,
  onError,
}) {
  const [resolvedUrl, setResolvedUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function resolveImage() {
      setResolvedUrl("");
      setFailed(false);
      if (typeof imageUrl !== "string" || !imageUrl) {
        return;
      }

      if (
        /^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(imageUrl) ||
        /^https?:\/\//i.test(imageUrl)
      ) {
        setResolvedUrl(imageUrl);
        return;
      }

      if (!isSupabaseStoragePath(imageUrl)) {
        setFailed(true);
        onError?.();
        return;
      }

      try {
        const blob = await downloadProjectImage(imageUrl);
        if (!active) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setResolvedUrl(objectUrl);
      } catch {
        if (active) {
          setFailed(true);
          onError?.();
        }
      }
    }

    void resolveImage();

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [imageUrl, onError]);

  if (failed) {
    return (
      <span
        role="img"
        aria-label={`${alt}: image unavailable`}
        className={`flex items-center justify-center bg-[rgba(8,2,15,0.55)] text-[10px] text-[color:var(--text-muted-silver)] ${className ?? ""}`}
      >
        Image unavailable
      </span>
    );
  }

  if (!resolvedUrl) {
    return null;
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      onError={() => {
        setFailed(true);
        onError?.();
      }}
      className={className}
      referrerPolicy="no-referrer"
    />
  );
}
