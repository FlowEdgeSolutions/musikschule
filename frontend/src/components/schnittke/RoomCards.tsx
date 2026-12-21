import Image from "next/image";
import Link from "next/link";
import { roomPath, type Room } from "./rooms";
import "./room-pages.css";

/** Karten, die zu den Raumseiten führen. */
export const RoomCards = ({ rooms }: { rooms: Room[] }) => (
  <div className={rooms.length === 3 ? "room-cards room-cards--three" : "room-cards"}>
    {rooms.map((room) => (
      <Link key={room.slug} href={roomPath(room)} className="room-tile">
        <Image src={room.photos[0].src} alt={room.photos[0].alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
        <span className="room-tile__text">
          <strong>{room.name}</strong>
          <span>{room.summary}</span>
          <em>Ansehen und anfragen →</em>
        </span>
      </Link>
    ))}
  </div>
);
