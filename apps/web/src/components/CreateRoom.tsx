import { useCreateRoom } from "@/hooks/useCreateRoom";
import type { RoomResponse } from "@/api/createRoom";
import { Button } from "@all-chat/ui/components/button";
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
import { USER_ID } from "../constant";
import { CirclePlus } from "lucide-react";
import { useState, type ReactElement } from "react";

export default function CreateRoom({
  showIcon = false,
  trigger,
  open,
  onOpenChange,
  onCreated,
}: {
  showIcon?: boolean;
  trigger?: ReactElement | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCreated?: (room: RoomResponse) => void;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const createRoom = useCreateRoom();
  const dialogOpen = open ?? uncontrolledOpen;
  const setDialogOpen = (nextOpen: boolean) => {
    if (open === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) {
      createRoom.reset();
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(e.currentTarget);
    // console.log(formData.get("room_name"));   // { room_name: "Room r", description: "...", password: "..." }

    createRoom.mutate(
      {
        room_name: formData.get("room_name") as string,
        description: formData.get("description") as string,
        password: formData.get("password") as string,
        owner_id: USER_ID,
      },
      {
        onSuccess: (room) => {
          form.reset();
          onCreated?.(room);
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
            <button
              type="button"
              aria-label="Create room"
              className="items-center inline-flex size-8 justify-center rounded-full gap-2 bg-white border border-solid border-[#E4E4E8] [box-shadow:#0000000D_0px_1px_2px] cursor-pointer hover:bg-[#F5F5F5] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27272B]/20"
            >
              <CirclePlus
                size={16}
                className="text-[#27272B] shrink-0"
                strokeWidth={2}
              />
            </button>
          ) : (
            <Button className="rounded-3xl p-4 cursor-pointer">
              Create Room
            </Button>
          ))
        }
      />
    );

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      {triggerElement}
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit}>
          <DialogHeader className="mb-2">
            <DialogTitle>Create Room</DialogTitle>
            <DialogDescription>
              <span className="text-red-700">
                {createRoom.isError && createRoom.error.message}
              </span>
              <span className="text-green-700">
                {createRoom.isSuccess && "Room Created Successfully!!!"}
              </span>
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <Label htmlFor="name-1">Room Name</Label>
              <Input id="room_name" name="room_name" defaultValue="Room r" />
            </Field>
            <Field>
              <Label htmlFor="name-1">Room description</Label>
              <Input
                id="description"
                name="description"
                defaultValue="Room r is for rumour"
              />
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
              disabled={createRoom.isPending}
              className={"rounded-md cursor-pointer"}
              type="submit"
            >
              {createRoom.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
