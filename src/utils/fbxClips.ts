import * as THREE from "three";

const HIPS_POS_TRACK = "Random_Agent_ModelHips.position";

/**
 * Clones an AnimationClip and normalizes `Random_Agent_ModelHips.position` X/Z
 * so retargeted Mixamo clips blend onto `Model.fbx` without sudden XZ teleports.
 * Set `keepZDelta = true` for forward-walking clips (`push.fbx`) so relative
 * push stride is preserved starting from 0.
 */
export function stabilizeClipHipsXZ(
  sourceClip: THREE.AnimationClip,
  name: string,
  keepZDelta = false,
): THREE.AnimationClip {
  const clip = sourceClip.clone();
  clip.name = name;

  const hipsTrack = clip.tracks.find((track) => track.name === HIPS_POS_TRACK);
  if (!hipsTrack) return clip;

  const values = new Float32Array(hipsTrack.values);
  const startX = values[0] ?? 0;
  const startZ = values[2] ?? 0;

  for (let i = 0; i < values.length; i += 3) {
    values[i] = keepZDelta ? values[i] - startX : 0;
    values[i + 2] = keepZDelta ? values[i + 2] - startZ : 0;
  }

  hipsTrack.values = values;
  return clip;
}

/**
 * Builds a confident "hands on waist" AnimationClip on `Model.fbx`
 * (`Random_Agent_Model` skeleton) starting from `Standing Greeting.fbx` t = 0:
 *  - 0.00 -> 0.55s: smoothly places both hands onto her waist/hips with elbows flared
 *    and holds the settled stance cleanly.
 */
export function createHandsOnWaistClip(
  standingClip: THREE.AnimationClip,
  rigScene: THREE.Object3D,
  name = "handsOnWaist",
): THREE.AnimationClip {
  const readTrackQuatAtZero = (boneName: string): THREE.Quaternion => {
    const track = standingClip.tracks.find(
      (t) => t.name === `${boneName}.quaternion`,
    );
    if (track && track.values.length >= 4) {
      return new THREE.Quaternion(
        track.values[0],
        track.values[1],
        track.values[2],
        track.values[3],
      ).normalize();
    }
    const fallbackNode = rigScene.getObjectByName(boneName);
    return fallbackNode ? fallbackNode.quaternion.clone() : new THREE.Quaternion();
  };

  const hipsTrack = standingClip.tracks.find((t) => t.name === HIPS_POS_TRACK);
  const hipsRestY =
    hipsTrack && hipsTrack.values.length >= 2 ? hipsTrack.values[1] : 89.1;

  const baseHead = readTrackQuatAtZero("Random_Agent_ModelHead");
  const baseSpine1 = readTrackQuatAtZero("Random_Agent_ModelSpine1");
  const baseRA = readTrackQuatAtZero("Random_Agent_ModelRightArm");
  const baseLA = readTrackQuatAtZero("Random_Agent_ModelLeftArm");
  const baseRFA = readTrackQuatAtZero("Random_Agent_ModelRightForeArm");
  const baseLFA = readTrackQuatAtZero("Random_Agent_ModelLeftForeArm");
  const baseRH = readTrackQuatAtZero("Random_Agent_ModelRightHand");
  const baseLH = readTrackQuatAtZero("Random_Agent_ModelLeftHand");

  const mulEuler = (base: THREE.Quaternion, x: number, y: number, z: number) =>
    base
      .clone()
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));

  const times = [0.0, 0.25, 0.55];

  const pushQ = (arr: number[], q: THREE.Quaternion) => {
    arr.push(q.x, q.y, q.z, q.w);
  };

  const headVals: number[] = [];
  const spine1Vals: number[] = [];
  const raVals: number[] = [];
  const laVals: number[] = [];
  const rfaVals: number[] = [];
  const lfaVals: number[] = [];
  const rhVals: number[] = [];
  const lhVals: number[] = [];

  const weights = [0.2, 0.65, 1.0];

  for (let i = 0; i < times.length; i++) {
    const w = weights[i];

    pushQ(headVals, mulEuler(baseHead, 0, 0, 0));
    pushQ(spine1Vals, mulEuler(baseSpine1, w * -0.03, 0, 0));

    // Flare upper arms outward to the sides
    pushQ(
      raVals,
      mulEuler(baseRA, w * -0.08, w * 0.14, w * -0.46),
    );
    pushQ(
      laVals,
      mulEuler(baseLA, w * -0.08, w * -0.14, w * 0.46),
    );

    // Bend forearms inward so hands rest cleanly on the waist/hips
    pushQ(
      rfaVals,
      mulEuler(baseRFA, w * 0.22, w * 0.12, w * -1.45),
    );
    pushQ(
      lfaVals,
      mulEuler(baseLFA, w * 0.22, w * -0.12, w * 1.45),
    );

    // Angle palms inward against the waist
    pushQ(
      rhVals,
      mulEuler(baseRH, 0, 0, w * -0.28),
    );
    pushQ(
      lhVals,
      mulEuler(baseLH, 0, 0, w * 0.28),
    );
  }

  const endTime = times[times.length - 1];
  const tracks: THREE.KeyframeTrack[] = [];
  const overriddenNames = new Set([
    "Random_Agent_ModelHips.position",
    "Random_Agent_ModelHead.quaternion",
    "Random_Agent_ModelSpine1.quaternion",
    "Random_Agent_ModelRightArm.quaternion",
    "Random_Agent_ModelLeftArm.quaternion",
    "Random_Agent_ModelRightForeArm.quaternion",
    "Random_Agent_ModelLeftForeArm.quaternion",
    "Random_Agent_ModelRightHand.quaternion",
    "Random_Agent_ModelLeftHand.quaternion",
  ]);

  tracks.push(
    new THREE.VectorKeyframeTrack(
      HIPS_POS_TRACK,
      [0, endTime],
      [0, hipsRestY, 0, 0, hipsRestY, 0],
    ),
  );

  for (const srcTrack of standingClip.tracks) {
    if (overriddenNames.has(srcTrack.name)) continue;
    const stride = srcTrack.getValueSize();
    const firstVal = Array.from(srcTrack.values.slice(0, stride));
    if (srcTrack instanceof THREE.QuaternionKeyframeTrack) {
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          srcTrack.name,
          [0, endTime],
          [...firstVal, ...firstVal],
        ),
      );
    } else if (srcTrack instanceof THREE.VectorKeyframeTrack) {
      tracks.push(
        new THREE.VectorKeyframeTrack(
          srcTrack.name,
          [0, endTime],
          [...firstVal, ...firstVal],
        ),
      );
    }
  }

  tracks.push(
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelHead.quaternion", times, headVals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelSpine1.quaternion", times, spine1Vals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelRightArm.quaternion", times, raVals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelLeftArm.quaternion", times, laVals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelRightForeArm.quaternion", times, rfaVals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelLeftForeArm.quaternion", times, lfaVals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelRightHand.quaternion", times, rhVals),
    new THREE.QuaternionKeyframeTrack("Random_Agent_ModelLeftHand.quaternion", times, lhVals),
  );

  return new THREE.AnimationClip(name, endTime, tracks);
}
