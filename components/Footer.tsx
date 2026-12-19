import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FaInstagram, FaTelegramPlane, FaWhatsapp } from "react-icons/fa";

const staticFooterLinks = [
  {
    title: "دسترسی سریع",
    subTitle: [
      { value: "صفحه ی اصلی", link: "/" },
      { value: "محصولات", link: "/products" },
      { value: "برند ها", link: "/brands" },
      { value: "پنل کاربری", link: "/orders" },
    ],
  },
  {
    title: "گالری ساعت سیلور",
    subTitle: [{ value: "تماس با ما", link: "/call-us" }],
  },
];

const socialLinks = [
  {
    name: "Instagram 1",
    href: "https://instagram.com/silverwatch1_/",
    icon: FaInstagram,
  },

  {
    name: "Telegram",
    href: "https://t.me/silverwatchgallery",
    icon: FaTelegramPlane,
  },
  {
    name: "WhatsApp",
    href: "https://chat.whatsapp.com/K8uXErmCrdDBvX4sG2taE2?s=sh&p=a&ilr=0",
    icon: FaWhatsapp,
  },
];

const Footer = async () => {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    take: 5,
  });

  return (
    <footer className=" bg-zinc-950">
      <div className="p-8 flex justify-between items-center sm:px-0 sm:max-w-xl md:max-w-2xl lg:max-w-[calc(768px+25vw)] lg:px-6 xl:max-w-[calc(960px+25vw)] xl:px-8 mx-auto text-white">
        <div className="flex flex-col gap-8 sm:gap-4 sm:flex-row w-full justify-between">
          <div
            data-nosnippet
            className="sm:max-w-[25%] flex flex-col gap-2 border-b sm:border-b-0 pb-2"
          >
            <Link href={"/"} aria-label="صفحه اصلی گالری ساعت سیلور">
              <Image
                src={"/logo.png"}
                width={100}
                height={105}
                alt="لوگو گالری ساعت سیلور"
              />
            </Link>
            <h3>شعبه مرکزی</h3>
            <p className="text-zinc-400">
              فردیس، بین کانال و فلکه دوم، نبش خیابان هجدهم، پلاک 1069، فروشگاه
              ساعت سیلور، صمدی
              <br />
              شماره تماس:
              <a href="tel:+982636505796">36505796-026</a>
              <br />
              صمدی:
              <a href="tel:+989121497245">1497245-0912</a>
            </p>

            <h3>شعبه فردیس</h3>
            <p className="text-zinc-400">
              فردیس، نرسیده به کانال، رو به روی ایستگاه اتوبوس، طبقه همکف، پاساژ
              نظری، پلاک 35
              <br />
              شماره تماس:
              <a href="tel:+982636557863"> 36557863-026</a>
              <br />
              صمدی: <a href="tel:+989121497245">1497245-0912</a>
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h3>ما را دنبال کنید</h3>

            <div className="flex gap-3">
              {socialLinks.map(({ name, href, icon: Icon }) => (
                <Link
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="rounded-full border border-zinc-700 p-2 text-zinc-400 transition-all hover:border-white hover:text-white"
                >
                  <Icon size={20} />
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3>{staticFooterLinks[0].title}</h3>
            <ul className="flex flex-col gap-1">
              {staticFooterLinks[0].subTitle.map((item) => (
                <li key={item.value}>
                  <Link
                    className="text-zinc-400 hover:text-zinc-500"
                    href={item.link}
                  >
                    {item.value}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3>لینک های کاربران</h3>
              <ul className="flex flex-col gap-1">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      className="text-zinc-400 hover:text-zinc-500"
                      href={`/products?category=${category.slug}`}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    className="text-zinc-400 hover:text-zinc-500"
                    href="/offers"
                  >
                    ساعت های دارای تخفیف
                  </Link>
                </li>
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <h3>{staticFooterLinks[1].title}</h3>
            <ul className="flex flex-col gap-1">
              {staticFooterLinks[1].subTitle.map((item) => (
                <li key={item.value}>
                  <Link
                    className="text-zinc-400 hover:text-zinc-500"
                    href={item.link}
                  >
                    {item.value}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Link
              href="https://trustseal.enamad.ir/?id=4515368&Code=ZjrDbPipbHtMZFLHhU7m9MR6oCVu6Mbo"
              referrerPolicy="origin"
              target="_blank"
            >
              <Image
                referrerPolicy="origin"
                src="https://trustseal.enamad.ir/logo.aspx?id=4515368&Code=ZjrDbPipbHtMZFLHhU7m9MR6oCVu6Mbo"
                width={140}
                height={140}
                alt="نماد اعتماد الکترونیکی اینماد"
              />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
