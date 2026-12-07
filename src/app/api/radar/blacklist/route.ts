import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const showInactive = searchParams.get("showInactive") === "true";

    const entries = await prisma.blacklistEntry.findMany({
      where: showInactive ? {} : { isActive: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, entries });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to load blacklist" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { ipAddress, email, visitorId, reason = "Troll / Abusive", notes } = body;

    let targetIp = ipAddress;
    let targetEmail = email;

    // If visitorId is provided, lookup their IP and email and terminate their active chat
    if (visitorId) {
      const visitor = await prisma.liveVisitor.findUnique({
        where: { id: visitorId },
      });
      if (visitor) {
        if (!targetEmail && visitor.email) targetEmail = visitor.email;
        // Close active session
        await prisma.liveVisitor.update({
          where: { id: visitorId },
          data: {
            status: "closed",
            isOnline: false,
            closerNotes: notes ? `[BLOCKED - ${reason}] ${notes}` : `[BLOCKED - ${reason}]`,
          },
        });

        // Insert system record
        await prisma.chatMessage.create({
          data: {
            visitorId,
            senderType: "system",
            senderName: "Security Shield",
            content: `Visitor blacklisted and session terminated by ${sessionUser.westernPersonaName || sessionUser.realFullName}. Reason: ${reason}.`,
          },
        });
      }
    }

    const entry = await prisma.blacklistEntry.create({
      data: {
        ipAddress: targetIp || null,
        email: targetEmail ? targetEmail.toLowerCase().trim() : null,
        visitorId: visitorId || null,
        reason,
        notes: notes || null,
        blockedBy: sessionUser.westernPersonaName || sessionUser.realFullName || "Floor Closer",
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, entry });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to add blacklist entry" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (sessionUser.role !== "owner") {
      return NextResponse.json(
        { success: false, error: "Only the Agency Owner can remove blacklist entries." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "id is required" }, { status: 400 });
    }

    await prisma.blacklistEntry.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Entry unbanned and removed from blacklist." });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to remove blacklist entry" },
      { status: 500 }
    );
  }
}
