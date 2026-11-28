import { useState } from "react";

// What goes inside a Community avatar circle: the member's profile photo when they have
// one, otherwise their initial(s). Falls back to the initials if the photo fails to load.
// The circle itself (size, colour) stays with the parent's class, e.g. .community-avatar.
export default function AvatarFace({ url, fallback }) {
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return <img src={url} alt="" className="community-avatar-photo" loading="lazy" decoding="async" onError={() => setFailed(true)} />;
  }
  return fallback;
}
