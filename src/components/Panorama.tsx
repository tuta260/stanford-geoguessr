import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { Location, MoveMode } from '../game/types';
import type { StreetViewLib } from '../maps/googleMaps';

export interface PanoramaHandle {
  /** Jump back to where the round started. */
  returnToStart(): void;
}

interface Props {
  lib: StreetViewLib;
  location: Location;
  moveMode: MoveMode;
  onHeadingChange?(heading: number): void;
}

export const Panorama = forwardRef<PanoramaHandle, Props>(function Panorama(
  { lib, location, moveMode, onHeadingChange },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const panoRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const onHeadingRef = useRef(onHeadingChange);
  onHeadingRef.current = onHeadingChange;

  useImperativeHandle(
    ref,
    () => ({
      returnToStart() {
        const pano = panoRef.current;
        if (!pano) return;
        pano.setPano(location.panoId);
        pano.setPov({ heading: location.heading, pitch: 0 });
        pano.setZoom(0);
      },
    }),
    [location],
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const canMove = moveMode === 'roam';
    const frozen = moveMode === 'frozen';
    const ControlPosition = google.maps.ControlPosition as typeof google.maps.ControlPosition | undefined;

    const pano = new lib.StreetViewPanorama(containerRef.current, {
      pano: location.panoId,
      pov: { heading: location.heading, pitch: 0 },
      zoom: 0,
      // Hide everything that would give the answer away.
      addressControl: false,
      showRoadLabels: false,
      enableCloseButton: false,
      fullscreenControl: false,
      motionTracking: false,
      motionTrackingControl: false,
      // Our own compass replaces Google's pan control.
      panControl: false,
      zoomControl: !frozen,
      ...(ControlPosition && { zoomControlOptions: { position: ControlPosition.LEFT_BOTTOM } }),
      // Movement rules for the chosen mode.
      linksControl: canMove,
      clickToGo: canMove,
      scrollwheel: !frozen,
      disableDoubleClickZoom: !canMove,
    });
    panoRef.current = pano;

    const listeners = [
      pano.addListener('pov_changed', () => onHeadingRef.current?.(pano.getPov().heading)),
    ];
    // In "stay" mode, arrow keys or double-click could still step to a neighbor; snap back.
    if (!canMove) {
      listeners.push(
        pano.addListener('pano_changed', () => {
          if (pano.getPano() !== location.panoId) pano.setPano(location.panoId);
        }),
      );
    }
    onHeadingRef.current?.(location.heading);

    return () => {
      listeners.forEach((l) => l.remove());
      pano.setVisible(false);
      panoRef.current = null;
    };
  }, [lib, location, moveMode]);

  return (
    <div className="panorama">
      <div ref={containerRef} className="panorama-canvas" />
      {/* "Snapshot" mode: no panning or zooming either, so block input entirely. */}
      {moveMode === 'frozen' && <div className="panorama-blocker" aria-hidden />}
    </div>
  );
});
