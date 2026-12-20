// DEMO DATA ONLY: sample scan images for the fictional demo records, not real patient images.

export const demoImages: Record<string, number[]> = {
  r4: [require("@/assets/demo/xray.jpg")],
  r5: [require("@/assets/demo/ultrasound.jpg")],
  r12: [require("@/assets/demo/mri.jpg")],
  r13: [require("@/assets/demo/ct.jpg")],
};

export const demoThumbs: Record<string, number> = {
  r4: require("@/assets/demo/xray.jpg"),
  r5: require("@/assets/demo/ultrasound.jpg"),
  r12: require("@/assets/demo/mri-thumb.jpg"),
  r13: require("@/assets/demo/ct.jpg"),
};
