import { Button } from "@all-chat/ui/components/button";
import type { JoinRoomResponse } from "@/api/joinRoom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@all-chat/ui/components/dialog";
import { Field, FieldGroup } from "@all-chat/ui/components/field";
import { Input } from "@all-chat/ui/components/input";
import { Label } from "@all-chat/ui/components/label";
import { useJoinRoom } from "@/hooks/useJoinRoom";
import { USER_ID } from "@/constant";
import { UserRoundKey } from "lucide-react";
import { useState, type ReactElement } from "react";

export default function JoinRoom({
  onJoined,
  showIcon = false,
  trigger,
  open,
  onOpenChange,
  onJoinedRoom,
}: {
  showIcon?: boolean;
  trigger?: ReactElement | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onJoined?: (roomId: string) => void;
  onJoinedRoom?: (room: JoinRoomResponse) => void;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const joinRoom = useJoinRoom();
  const dialogOpen = open ?? uncontrolledOpen;
  const setDialogOpen = (nextOpen: boolean) => {
    if (open === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      joinRoom.reset();
    }
  };

  const handleJoinRoom = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(e.currentTarget);
    const room_name = String(form.get("room_name"));
    const password = String(form.get("password"));

    joinRoom.mutate(
      {
        room_name,
        password,
        user_id: USER_ID,
      },
      {
        onSuccess: (room) => {
          formElement.reset();
          onJoined?.(room.id);
          onJoinedRoom?.(room);
          setDialogOpen(false);
        },
      },
    );
  };

  const triggerElement =
    trigger === null ? null : (
      <DialogTrigger
        render={
          trigger ?? (showIcon ? (
            <UserRoundKey
              size={21}
              className="text-[#777777] shrink-0 mr-[7.5px] cursor-pointer"
              strokeWidth={1.5}
            />
          ) : (
            <Button variant="ghost" className="rounded-3xl p-4 cursor-pointer">
              Join Room
            </Button>
          ))
        }
      />
    );

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {triggerElement}
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleJoinRoom}>
          <DialogHeader className="mb-2">
            <DialogTitle>Join Room</DialogTitle>
            <DialogDescription aria-live="polite">
              {joinRoom.isError ? (
                <span className="text-red-700">{joinRoom.error.message}</span>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="name-1">Room Name</Label>
              <Input id="room_name" name="room_name" defaultValue="Room r" />
            </Field>
            <Field>
              <Label htmlFor="username-1">Password</Label>
              <Input
                id="password"
                name="password"
                defaultValue="rumour rumour"
              />
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            {/* <DialogClose render={<Button className="rounded-md cursor-pointer" variant="outline">Cancel</Button>} /> */}
            <Button
              disabled={joinRoom.isPending}
              className="rounded-md cursor-pointer"
              type="submit"
            >
              {joinRoom.isPending ? "Joining..." : "Join"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
