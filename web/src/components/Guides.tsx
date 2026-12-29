import Link from "next/link";
export const guides = [
  {
    slug: "word-to-pdf-layout",
    title: "Keep a résumé on one page when converting Word to PDF",
    intro:
      "A single extra line can push your contact details or references onto a second page. Check these three things before submitting a résumé.",
    steps: [
      [
        "Check the source page size",
        "Open the document in print preview. A4 and US Letter have different widths and heights. Choose the size required by the recipient before adjusting margins. Note the page count and the final line of each page.",
      ],
      [
        "Look for font substitution",
        "Export a test copy. If only a few headings wrap differently, look at the font first. Replace unusual fonts with a common typeface in a copy of your document. If the exact typeface matters, export directly from the application that has it installed.",
      ],
      [
        "Verify the file you will send",
        "Open the PDF at full size. Check the last bullet, dates aligned against the right edge and hyperlinks. Select and copy a line of text to confirm it remains readable. If one line spills onto a new page, trim excess paragraph spacing in the source and convert again.",
      ],
    ],
    links: [
      ["Word to PDF", "/word-to-pdf"],
      ["Compress a PDF", "/compress-pdf"],
    ],
  },
  {
    slug: "merge-application-documents",
    title: "Combine certificates and forms into one PDF",
    intro:
      "Suppose an application asks for a signed form followed by two certificates. Assemble the pages in that order and check the final file before uploading.",
    steps: [
      [
        "Prepare a working copy",
        "Keep the originals. Give working files names such as 01-form, 02-degree and 03-transcript. If a certificate is a photo, convert it to a PDF first and check that no stamp or border is cut off.",
      ],
      [
        "Check order and orientation",
        "Place the form first in Merge PDF. If the form has two pages and each certificate has one, expect four pages. Rotate sideways scans before merging. Avoid modifying digitally signed PDFs when the recipient needs the original signature to validate.",
      ],
      [
        "Check the final upload",
        "Download the combined PDF and read every page at normal zoom. Check names and registration numbers. If the result exceeds the upload limit, compress a copy and compare the smallest lettering and seals against the original.",
      ],
    ],
    links: [
      ["Image to PDF", "/jpg-to-pdf"],
      ["Merge PDF", "/merge-pdf"],
      ["Rotate pages", "/rotate-pdf"],
    ],
  },
  {
    slug: "photo-upload-limit",
    title: "Prepare a 600 × 600 photo under 100 KB",
    intro:
      "An upload form may check both pixel dimensions and file size. Changing DPI alone will not meet either limit.",
    steps: [
      [
        "Crop before compressing",
        "Start with a photo at least 600 pixels on each side. Select Custom and enter 600 for both width and height. Use Crop and drag the image to keep the subject centered. Stretch can change facial proportions.",
      ],
      [
        "Leave a margin below the limit",
        "Choose JPG and set the size to 99 KB. Freenoo uses 1,000 bytes per KB, so a successful export is 99,000 bytes. For an exact target, the editor adjusts JPEG quality and can add padding. A larger target does not restore detail.",
      ],
      [
        "Check for artifacts",
        "Open the saved JPG at full size. Look for blocky edges around the eyes or text. If details are unclear, use a cleaner original with a simpler background. Keep the required dimensions and follow the receiving site’s rules about editing photos.",
      ],
    ],
    links: [
      ["Resize image", "/resize-image"],
      ["Compress image", "/compress-image"],
      ["Change image DPI", "/change-image-dpi"],
    ],
  },
  {
    slug: "transparent-background",
    title: "Keep a background transparent after downloading",
    intro:
      "A white rectangle behind a cutout usually comes from the file format, a background layer or the program used to view the file.",
    steps: [
      [
        "Inspect the edge",
        "Use Remove background with a photo where the subject stands out. Look for the checkerboard around the subject. If the model cuts into hair or light fabric, try an original with stronger contrast.",
      ],
      [
        "Choose the right format",
        "Select Transparent, then download PNG. A JPG fills transparent areas with white. Converting that JPG back to PNG does not recreate the missing transparency. Start again from the original instead.",
      ],
      [
        "Test against two colors",
        "Place the downloaded PNG on a dark slide and then a light slide. A clean cutout shows the slide color around the subject. If white appears only in the photo viewer, its default canvas may be the reason.",
      ],
    ],
    links: [
      ["Remove background", "/remove-background"],
      ["Change background", "/change-background"],
    ],
  },
];
export function GuideLinks() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {guides.map((g) => (
        <Link
          key={g.slug}
          href={"/guides/" + g.slug}
          className="tool-card rounded-xl p-5"
        >
          <h3 className="font-semibold mb-2">{g.title}</h3>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--text-soft)" }}
          >
            {g.intro}
          </p>
          <span className="inline-block mt-4 text-sm underline">
            Read guide →
          </span>
        </Link>
      ))}
    </div>
  );
}
