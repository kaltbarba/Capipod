import { getCoordinateKey } from "@utils";
import { PodState, type CoordinateKey, type Pod } from "@types";

export function findPod({
  pods,
  coordinateKey,
}: {
  pods: Pod[];
  coordinateKey: CoordinateKey;
}): Pod | undefined {
  return pods.find((pod) => getCoordinateKey(pod.coordinate) === coordinateKey);
}

export function activatePod({
  pods,
  podId,
}: {
  pods: Pod[];
  podId: Pod["id"];
}): Pod[] {
  return pods.map((pod) =>
    pod.id === podId
      ? {
          ...pod,
          state: PodState.active,
          activeTurnsRemaining: pod.duration,
        }
      : pod,
  );
}
