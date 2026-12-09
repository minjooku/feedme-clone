"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { updateDisplayName, type UpdateDisplayNameState } from "../server/actions";
import type { Profile } from "../types";

const initialState: UpdateDisplayNameState = { status: "idle" };

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>프로필</CardTitle>
        <CardDescription>다른 화면에 보일 이름을 정하세요</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">이메일</FieldLabel>
              <Input id="email" type="email" value={profile.email} readOnly disabled />
              <FieldDescription>이메일은 바꿀 수 없어요</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="display_name">표시 이름</FieldLabel>
              <Input
                id="display_name"
                name="display_name"
                defaultValue={profile.display_name ?? ""}
                maxLength={50}
              />
            </Field>
            {state.status === "error" && <FieldError>{state.message}</FieldError>}
            {state.status === "success" && (
              <p role="status" className="text-sm text-muted-foreground">
                {state.message}
              </p>
            )}
            <Button type="submit" className="w-fit" disabled={isPending}>
              {isPending ? "저장하는 중..." : "저장"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
