import * as React from "react";
import { useTranslation } from "react-i18next";
import Lightbox, { type Slide } from "yet-another-react-lightbox";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { cn } from "../lib/cn";

export interface LightboxImage {
  /** Main picture (e.g. the annotated snapshot). */
  src: string;
  alt?: string;
  /** Optional clean copy; when present the viewer offers an Annotated / Clean switch. */
  cleanSrc?: string;
  /** Smaller picture for thumbnails / table cells. */
  thumbSrc?: string;
}

export interface ImageLightboxProps<T extends LightboxImage = LightboxImage> {
  images: T[];
  initialIndex?: number;
  open: boolean;
  onClose: () => void;
  /**
   * Extra toolbar buttons for the current image (e.g. core Rgeeb's "False alert" button).
   * Keeps product features out of the kit.
   */
  renderToolbarActions?: (image: T, index: number) => React.ReactNode;
  /** Shown while loading and when a picture fails. Default "/logo-dark.png". */
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK = "/logo-dark.png";

/** The slide source for the chosen view: the clean copy only when asked for AND present. */
export function lightboxSlideSrc(img: LightboxImage, showClean: boolean, fallback: string): string {
  if (showClean && img.cleanSrc) return img.cleanSrc;
  return img.src || fallback;
}

function AnnotatedCleanToggle({ showClean, onChange }: { showClean: boolean; onChange: (clean: boolean) => void }) {
  const { t } = useTranslation();
  const base =
    "px-2.5 py-1 text-xs font-semibold rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60";
  return (
    <div
      role="group"
      aria-label={t("lightbox.viewMode")}
      className="me-2 flex items-center gap-0.5 self-center rounded-lg bg-white/10 p-0.5"
    >
      <button
        type="button"
        aria-pressed={!showClean}
        className={cn(base, !showClean ? "bg-white text-black" : "text-white/80 hover:text-white")}
        onClick={() => onChange(false)}
      >
        {t("lightbox.annotated")}
      </button>
      <button
        type="button"
        aria-pressed={showClean}
        className={cn(base, showClean ? "bg-white text-black" : "text-white/80 hover:text-white")}
        onClick={() => onChange(true)}
      >
        {t("lightbox.clean")}
      </button>
    </div>
  );
}

function LightboxThumbnail({ slide, rect, fallbackSrc }: { slide: Slide; rect: { width: number; height: number }; fallbackSrc: string }) {
  const [hasError, setHasError] = React.useState(false);
  const rawSrc = "src" in slide ? (slide.src as string) : "";
  const failed = hasError || !rawSrc;
  return (
    <div
      className="relative flex size-full items-center justify-center overflow-hidden rounded bg-black/40"
      style={{ width: rect.width, height: rect.height }}
    >
      <img
        src={failed ? fallbackSrc : rawSrc}
        alt=""
        className={cn("size-full transition-all duration-200", failed ? "object-contain p-2 opacity-60" : "object-cover")}
        onError={() => setHasError(true)}
      />
    </div>
  );
}

/**
 * Full-featured image viewer (yet-another-react-lightbox): zoom, thumbnails, fullscreen, slideshow,
 * counter, keyboard navigation, and an Rgeeb logo fallback for broken pictures.
 */
export function ImageLightbox<T extends LightboxImage = LightboxImage>({
  images,
  initialIndex = 0,
  open,
  onClose,
  renderToolbarActions,
  fallbackSrc = DEFAULT_FALLBACK,
}: ImageLightboxProps<T>) {
  const { t } = useTranslation();
  const [showClean, setShowClean] = React.useState(false);
  const [index, setIndex] = React.useState(initialIndex);

  React.useEffect(() => {
    if (open) {
      setIndex(initialIndex);
      setShowClean(false);
    }
  }, [open, initialIndex]);

  const slides = React.useMemo(
    () => images.map((img) => ({ src: lightboxSlideSrc(img, showClean, fallbackSrc), alt: img.alt ?? "" })),
    [images, showClean, fallbackSrc],
  );

  if (!open || slides.length === 0) return null;

  const safeIndex = Math.min(Math.max(index, 0), images.length - 1);
  const current = images[safeIndex];
  const toolbarButtons: React.ReactNode[] = [];
  if (current?.cleanSrc) {
    toolbarButtons.push(<AnnotatedCleanToggle key="rgeeb-clean" showClean={showClean} onChange={setShowClean} />);
  }
  if (current && renderToolbarActions) {
    toolbarButtons.push(<React.Fragment key={`rgeeb-actions-${safeIndex}`}>{renderToolbarActions(current, safeIndex)}</React.Fragment>);
  }

  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={slides}
      on={{ view: ({ index: i }) => setIndex(i) }}
      toolbar={{ buttons: [...toolbarButtons, "close"] }}
      plugins={[Thumbnails, Zoom, Counter, Fullscreen, Slideshow]}
      thumbnails={{ position: "bottom", width: 80, height: 56, border: 2, borderRadius: 8, padding: 4, gap: 8 }}
      zoom={{ maxZoomPixelRatio: 5, scrollToZoom: true }}
      counter={{ container: { style: { pointerEvents: "none", userSelect: "none", zIndex: 10 } } }}
      slideshow={{ autoplay: false, delay: 3000 }}
      animation={{ fade: 250 }}
      carousel={{ finite: false, preload: 2 }}
      controller={{ closeOnBackdropClick: true }}
      render={{
        iconLoading: () => (
          <div className="pointer-events-none flex flex-col items-center justify-center">
            <img src={fallbackSrc} alt={t("common.loading")} className="h-14 w-auto animate-pulse opacity-40" />
          </div>
        ),
        iconError: () => (
          <div className="relative flex w-full max-w-sm flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl backdrop-blur-md">
            <img src={fallbackSrc} alt="" className="mb-4 h-20 w-auto object-contain drop-shadow-lg" />
            <span className="text-sm font-bold tracking-wide text-white">{t("lightbox.errorTitle")}</span>
            <span className="mt-1 text-xs text-white/50">{t("lightbox.errorDesc")}</span>
          </div>
        ),
        thumbnail: ({ slide, rect }) => <LightboxThumbnail slide={slide} rect={rect} fallbackSrc={fallbackSrc} />,
      }}
      styles={{
        root: { zIndex: 99999 },
        container: { backgroundColor: "rgba(0, 0, 0, 0.95)", zIndex: 99999 },
        toolbar: { zIndex: 100000, pointerEvents: "auto" },
        button: { zIndex: 100001, pointerEvents: "auto" },
        navigationPrev: { zIndex: 100001, pointerEvents: "auto" },
        navigationNext: { zIndex: 100001, pointerEvents: "auto" },
      }}
    />
  );
}

export interface ClickableThumbnailProps<T extends LightboxImage = LightboxImage> {
  src?: string;
  /** Sharper small picture for the cell; the viewer still opens `src`. */
  thumbSrc?: string;
  alt?: string;
  className?: string;
  /** All images on the page, for gallery navigation. */
  images?: T[];
  /** Index of this image in `images`. */
  currentIndex?: number;
  renderToolbarActions?: (image: T, index: number) => React.ReactNode;
  fallbackSrc?: string;
}

/** Lazy thumbnail (with logo placeholder while loading / on error) that opens the lightbox. */
export function ClickableThumbnail<T extends LightboxImage = LightboxImage>({
  src: fullSrc,
  thumbSrc,
  alt = "",
  className,
  images,
  currentIndex = 0,
  renderToolbarActions,
  fallbackSrc = DEFAULT_FALLBACK,
}: ClickableThumbnailProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [thumbFailed, setThumbFailed] = React.useState(false);
  const src = thumbSrc && !thumbFailed ? thumbSrc : fullSrc;
  const [hasError, setHasError] = React.useState(!src);

  React.useEffect(() => setThumbFailed(false), [thumbSrc]);
  React.useEffect(() => {
    setIsLoaded(false);
    setHasError(!src);
  }, [src]);

  const effectiveSrc = !fullSrc || (hasError && src === fullSrc) ? fallbackSrc : fullSrc;
  const gallery = (
    images && images.length > 0
      ? images.map((img) => ({ ...img, src: img.src || fallbackSrc, alt: img.alt ?? alt }))
      : [{ src: effectiveSrc, alt }]
  ) as T[];

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          setOpen(true);
        }}
        className={cn(
          "bg-muted/60 border-border/60 group relative flex cursor-zoom-in items-center justify-center overflow-hidden rounded border transition-transform select-none hover:scale-105 hover:shadow-md",
          className || "h-12 w-16",
        )}
      >
        {(!isLoaded || hasError || !src) && (
          <span className="bg-foreground/5 absolute inset-0 flex items-center justify-center p-1">
            <img
              src={fallbackSrc}
              alt=""
              className={cn("h-6 w-auto object-contain transition-opacity", !hasError && src ? "animate-pulse opacity-40" : "opacity-80")}
            />
          </span>
        )}
        {src && !hasError && (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              if (thumbSrc && src === thumbSrc && fullSrc) {
                setThumbFailed(true);
                return;
              }
              setHasError(true);
              setIsLoaded(true);
            }}
            className={cn("size-full object-cover transition-opacity duration-300", isLoaded ? "opacity-100" : "opacity-0")}
          />
        )}
      </button>
      <ImageLightbox
        images={gallery}
        initialIndex={images ? currentIndex : 0}
        open={open}
        onClose={() => setOpen(false)}
        renderToolbarActions={renderToolbarActions}
        fallbackSrc={fallbackSrc}
      />
    </>
  );
}
