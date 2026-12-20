import type { APIRoute, GetStaticPaths } from "astro";
import { deadlines, reviewed, updateNotice } from "../../../data/chaoszero/event-deadlines";
export const getStaticPaths: GetStaticPaths = () => deadlines.flatMap(d => "end" in d ? [{params:{id:d.id}, props:{d}}] : []);
const stamp=(iso:string)=>new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g,"");
const escape=(x:string)=>x.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/[;,]/g,ch=>"\\"+ch);
const fold=(line:string)=>line.match(/.{1,70}/gu)?.join("\r\n ")??"";
export const GET: APIRoute = ({props}) => {
  const {d}=props;
  return new Response([
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Project Avinoc//CZN Deadlines//EN","CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",`UID:czn-${d.id}@projectavinoc.com`,`DTSTAMP:${stamp(reviewed+"T00:00:00Z")}`,
    `DTSTART:${stamp(d.end)}`,`SUMMARY:${escape(d.name+" — "+d.action)}`,`URL:${d.source ?? updateNotice}`,`DESCRIPTION:${escape(d.detail)}`,"TRANSP:TRANSPARENT",
    "BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY",`DESCRIPTION:${escape(d.name+" ends tomorrow")}`,"END:VALARM",
    "END:VEVENT","END:VCALENDAR","",
  ].map(fold).join("\r\n"),{headers:{"Content-Type":"text/calendar; charset=utf-8"}});
};
