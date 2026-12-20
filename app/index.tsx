import { Redirect } from "expo-router";
import { useApp } from "@/src/store";

export default function Index() {
  const { state } = useApp();
  return <Redirect href={state.session === "ready" ? "/home" : "/welcome"} />;
}
