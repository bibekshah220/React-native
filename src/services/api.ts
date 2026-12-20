// Backend boundary. Swap `api` for an HTTP implementation when the HealthSathi backend exists.
// The demo implementation below runs on-device only and never sends data anywhere.
import { DEMO_OTP } from "@/src/mocks/demo";
import type { LabResult, MedicalRecord, RecordFile } from "@/src/types";
import { labLevel } from "@/src/utils";

export interface ReportExplanation {
  summary: string;
  flagged: LabResult[];
  questions: string[];
  model: string;
}

export interface Registration {
  phone: string;
  name: string;
  email?: string;
  password: string;
}

export interface HealthSathiApi {
  // `target` is a Nepal mobile number or an email address.
  requestOtp(target: string): Promise<void>;
  verifyOtp(target: string, code: string): Promise<boolean>;
  register(details: Registration): Promise<void>;
  uploadDocument(file: RecordFile, onProgress: (pct: number) => void): Promise<RecordFile>;
  explainReport(record: MedicalRecord): Promise<ReportExplanation>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const demoApi: HealthSathiApi = {
  async requestOtp() {
    await wait(700);
  },
  async verifyOtp(_target, code) {
    await wait(800);
    return code === DEMO_OTP;
  },
  async register() {
    // ponytail: nothing to store on-device; the password is only meaningful to a real auth backend.
    await wait(500);
  },
  async uploadDocument(file, onProgress) {
    for (let p = 0; p <= 100; p += 10) {
      onProgress(p);
      await wait(140);
    }
    return file;
  },
  async explainReport(record) {
    await wait(1400);
    const results = record.results ?? [];
    const flagged = results.filter((r) => labLevel(r) !== "normal");
    const summary = flagged.length
      ? `${flagged.length} of ${results.length} values in this report are outside the reference range printed by the lab: ${flagged
          .map((f) => f.name)
          .join(", ")}. The remaining values are within range. Only your doctor can tell you what these results mean for you.`
      : `All ${results.length} values in this report are within the reference ranges printed by the lab.`;
    const questions = flagged.length
      ? [
          `What could be causing my ${flagged[0].name.toLowerCase()} to be ${labLevel(flagged[0])}?`,
          "Do I need a repeat test, and when?",
          "Should I change my diet, activity or medicines?",
        ]
      : ["Do I need to repeat this test in future?"];
    return { summary, flagged, questions, model: "HealthSathi Reader (demo)" };
  },
};

export const api: HealthSathiApi = demoApi;
