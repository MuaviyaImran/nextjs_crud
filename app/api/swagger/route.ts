import { NextResponse } from "next/server";
import { swaggerSpec } from "../../../swagger";

export function GET() {
  return NextResponse.json(swaggerSpec);
}
