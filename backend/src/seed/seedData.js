import { pathToFileURL } from 'url';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { MenuCategory } from '../models/MenuCategory.js';
import { MenuItem } from '../models/MenuItem.js';
import { BlogPost } from '../models/BlogPost.js';
import { GalleryPhoto } from '../models/GalleryPhoto.js';
import { Testimonial } from '../models/Testimonial.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { Order } from '../models/Order.js';
import { ContactMessage } from '../models/ContactMessage.js';

const IMG = {
  heroTable:
    'https://lh3.googleusercontent.com/aida/ALJJyrCves4w0GEzYgGOv1Karqz7mUhaPILXUHwak6lnKlE18ZTyIBmAnwVmsQrC6gvLNIbdFSomCYcDBuiyJo3k8N4ER680MIOPTiqQCJxKBekHV5UELKiEPMyQMBqmxEnCLgPTKkpC_Qo0_l6C8IapyOkRsCSV3Hh4ow7wZR-QI_NzlrDY2ZnihF2FaqlgBEe772IEr7n9Wukt5eCVFo4_RYtAbZ2WhcLFK3y01U6DVMLvM4qXlqlXz-Enjg',
  indian:
    'https://lh3.googleusercontent.com/aida/ALJJyrCqMgOhtCsopv65_96v14f7ziJ3JX1GoIYhbGn0Wemw-nfGL6zib3e7L2PlhyUtftmmKxzRZK6Zh3J3xHvrFfU8BszUDk1PPWdJ4E8ku3roTw0NNMkNEz34CC5y3ckRsrEpHY1_tLhTHCIJi6M5z-Hr5552WAM1U1eKYkdrTsp9qlj0H0AVxazd0IS2wUL7pJvinb4wGeezk7WU7TaYs6Cjbe5mFh8Zz13QlCUdp7jt_8GO5ZnWJgdinrDISmH3QXk7oTw',
  chinese:
    'https://lh3.googleusercontent.com/aida/ALJJyrCkVlxQoxymxThi6CoZMvs14u_jB9pJo4PImqQQIhtjgi4lBBiPAlI34ddzHZ11awMkbwDVM_qfHE064Cmc0d8gL6glWNoi0UXLUDrtw3FLVO0leWMEtogTbN6x3wtoRiNTTMS4GjTzpjP1nJke9IyLGd-IhxbiSsvhYRxiqW-cRBmCyBg4UbssyjCpyvyd2z9e4TA07M7wErFcNy_LaS6auhufUGfJvd8jMloeo2ocGwrvX8MEj2yaDcEi',
  farmhousePizza:
    'https://lh3.googleusercontent.com/aida/ALJJyrAr4P-ZDI3XNcVqOBL35V4EFMkEfHlQEB0Zt6et_bDKQ8xbsfsv_QHu1_YYfn6JmhLZO27efgGX2NVjueOB1NCtVWDG8C1a0CTuy0jXeSRMyd7CXXciY64n0MYemgvmRJTJ0tL0l3U_Tp8nqhJqysXMFOIhaRwCPlkPZgmrWctXQa2BRXgAhJJu6_4yLDENcErgw9OenC2KXGjUdXEJ2hrMZAatXXDKzbiUg1iG5tguEV4w_BPcbGuQHQfSeAA',
  margheritaPizza:
    'https://lh3.googleusercontent.com/aida/ALJJyrCPXjLRSfc8Ocz8tiK_HTvphPelomxubcAj57Cabs0Ra8Z8VrwXAYj_FEt5uJg0V_IGcrG-KdwAtstiKc0Z4xNRfeADoDEhqoaVREDkChi8yp5pvO506UmypAvDrZhvWApJeb_1ujthVXvQrdzP-uW4lhWEY_-8Cn7DcxRbiM0yVm1eysYBLjqWHYsK5LH1h6eSvzpklTjVlwHI6gEood4TXPeQz2t-r5UYR2U37Bgc8dRPB-Lv637rmD5CfOD6',
  southIndian:
    'https://lh3.googleusercontent.com/aida/ALJJyrBKdgDDVZRnsTgrOSdI3hCPRU9np6g_8daZf7Rj_hY7ZhPbMbwvNSg90hvdBCjRfv652OaKbG9Mer950jWKOdlXjcdtfikSDwrx8LT2bOuwG62XsMJ63g1IWlLTIk899ZumKHba6FxbSwKNGVsjtoFS9vvf6PlDxqmBwL-hZsP0eF8aO-54KgF0dRrqDlpnJGF6MJN-4Hsxc3_tYsyUHgZK68el3SfRoEg8uffpBjFfAz7ZLBglzmbKZA',
  coldCoffee:
    'https://lh3.googleusercontent.com/aida/ALJJyrBP9TdMsTa26hc2SIh3284YqIDCluME52I-Z5gkPxGZjhd5u9FPjAgVBY6vkFk9JW2G15JJETKzsClJ-Ie0o5BtKT12Zl93SiJZryO-Ezz3QE87FzoOBhSWX_yO0NRH7Xttwu1DNLIblrgrvwFYCUZz3917N-lkL6v6eetDsD0mFLNWhnppjLbvZRsVbc0KadOXvtJojb5CI4XA4xby9rlc0CEQUwHtrmn_i2EhfsDdgxtZVX7OJjeqJEg',
  icedMocha:
    'https://lh3.googleusercontent.com/aida/ALJJyrBE-hPYKxXNsjBBRgOvGIfzaLKX2psNlg0iwO13mrVvmdAdOpwHLJWWQu_lP7XnNfga_uHPhLx4PUtWcw2GejSZysoozXnGZVjuKPRRi3xGb_1RzKcar7EjDEcWCxu3sz9y6PpGJdTOw5yf_Nu7Raxddha8Kbf9DpAiqqcd1nMNijZWNzVb0lz8G-wdZffMIfzHVSDlRF8UGs3RbUyS5wA5JSuloT44eCZtcv0xTuFTG05Map5YARGu0g',
  icedMatcha:
    'https://lh3.googleusercontent.com/aida/ALJJyrAtL6RaOFLjwt8nlORxNNC-JKPU_MQvPwFvkcwd5DPMALyWLnjLk8XMPNTtdg28s8SDT1aXD7ov7Mx2xoxwsW0l1rQX6k0xVub6T0gRvnNJPhZT46Mrz0leO72fg6xSWU3HKWghUhQxmCXV4UPt0ycINEf4IsSv-Z_548aNlH2AgCr7tfGwpKWthHsh6f1ktyB6doIAyFJBESO9_XKwmPdG4VWzxUAQ2mJ02XKNvkWIia1S7uaAlMMg4dk',
  lemonadeMatcha:
    'https://lh3.googleusercontent.com/aida/ALJJyrCnym4MF0ZLGhVYWjKBXVtILZppn5Cap1cINBetbaWBo1IbdHx7bbDmZ6tMw8OMJPSeVmOx3wuHj5T8UzEgXPq4TmGTthBowYbAvwGdtLKt2Tj_U0fKqyCrMVW-arsydYVsFoFSgz12uVO0noojAZGTGKTW4Kewjs0kjadpgoJZt5Gj3UvOwMnVGYKLYkqFiaEzfWKOoBgF67XG5hl_YfUBcHpoICBoFcgfO2USvbG03YTiiuq2rgc9kG4',
  brownieHome:
    'https://lh3.googleusercontent.com/aida/ALJJyrCss3oP6zRFatJgL2GVHjMdHSA6FbWJR_k8NarlSHiyf0Xg2mRe9xNPquf_NoDOqUSPAk17Chsqeeh0q-vzPmqsnOGruY1j9P-DrziwNIP3EXMkwUqcVRAq9ibGAnTyh_3EveLf2choKlhoGGsmxL5K7H0z0jo2_HqiLjK2_i9XDK6q6_3rZ_4WDssfe29P6SDBp4DcvI8ui83CEMrZbAS5I56RiErDsMkbZJIKtGS6wnro-bkZrxzx5OxJEOLEirQ',
  brownie:
    'https://lh3.googleusercontent.com/aida/ALJJyrDda7E7ouzPjt1R0tmPn2gfIqkySXbKItIPgTqid0dQG3OUo0Mc9FfWnyrnus7PB4ehAtKYA2JVMkx_a1bTLpcm91WP2y1iTieEpENXbD_E5fvFTCaIl5cUpjQ0S7OmeDlNZjo8PyGdkBDV66z9JxrXAq0ujAAa2YDVeZj3Ql--YV6_Mp7Ud7ZkVRfZBSZUUW6deLI8UViO_mzgr_RWt77BKIq-B6nJ8GgmcpkjVxU5sAfDvxYQOMPYrbDlPRlF-VU',
  ambience:
    'https://lh3.googleusercontent.com/aida/ALJJyrDXQpp-7hywe8Y9coBDolCegEy89a3Vl7tGiOy1HTf_uCxBbkDyCSscYi6yaZxMlZvYTIPxpiK9QlE8vStccZN-7JcvUMoeF-e_j8cPlOlGa21detT0LBwOOeOlVubhLnbvH6hKJh_qI7pJLk_Nm9_Qy_XZKDhmz26BT-73_sMUEFpoPp_2MVigIKMf4VvnU50yAX-qTnz3fiJ_3kmoNSdO54Z3OPjPb9g5FyFPz-zLPZLft-GYrw',
  aboutCraft:
    'https://lh3.googleusercontent.com/aida/ALJJyrBvuyXI1tI8J4WGCIqs4Chi30Isi8fT4GWHz3Dta43boFDKj90Q1uRrT3JQzPX6W125wonleq7vNhBsMd02twQcZtLdjG_8XAnn2T59wel1c_2plKTzCMl2ONZmk2eb6-vUkYKkuD4Ml9oAPmtwRCfckUW5IaYYxvpyQlIQ5BE2ARC6aOCkrBKdtas1m8InNSjh900wwUdt52rw1xvjfGaTG9Tv-rvyoyxsUnmLxhXkdvp5VS3_Oq7IH_9tr94',
};

const CATEGORIES = [
  {
    name: 'Indian',
    slug: 'indian',
    description:
      'Slow-simmered gravies, tandoor-baked naans, and aromatic saffron biryani prepared fresh to order.',
    summaryLine: 'Paneer Butter Masala, Dal Makhani, Garlic Naan, and fragrant Veg Biryani.',
    bannerImageUrl: IMG.indian,
    displayOrder: 1,
  },
  {
    name: 'Chinese',
    slug: 'chinese',
    description:
      'High-flame wok classics—crisp chilli potato, hakka noodles, and house-made Schezwan sauces.',
    summaryLine: 'Veg Hakka Noodles, Chilli Potato, Manchurian, Spring Rolls, and Schezwan Rice.',
    bannerImageUrl: IMG.chinese,
    displayOrder: 2,
  },
  {
    name: 'Italian',
    slug: 'italian',
    description:
      'Hand-stretched pizzas, creamy béchamel and arrabbiata pastas, and herb-brushed garlic bread.',
    summaryLine: 'Margherita & Cheese Burst Pizzas, White & Red Sauce Pasta, and Garlic Bread.',
    bannerImageUrl: IMG.farmhousePizza,
    displayOrder: 3,
  },
  {
    name: 'South Indian',
    slug: 'south-indian',
    description:
      'Crisp fermented dosas, pillowy idli sambhar, golden medu vada, and traditional filter coffee.',
    summaryLine: 'Crisp Masala Dosa, Idli Sambhar, Onion Uttapam, Medu Vada, and Filter Coffee.',
    bannerImageUrl: IMG.southIndian,
    displayOrder: 4,
  },
  {
    name: 'Beverages',
    slug: 'beverages',
    description:
      'Specialty espresso, frothy cold coffee, ceremonial iced matcha lattes, and fresh fruit smoothies.',
    summaryLine: 'Iced Americano, Cold Coffee, Iced Mocha, Strawberry Smoothie, and Iced Matcha.',
    bannerImageUrl: IMG.lemonadeMatcha,
    displayOrder: 5,
  },
  {
    name: 'Desserts',
    slug: 'desserts',
    description:
      'Warm chocolate brownies, New York cheesecake, Belgian waffles, and molten lava cakes.',
    summaryLine: 'Warm Chocolate Brownie, Cheesecake, Belgian Waffles, Lava Cake, and Sundaes.',
    bannerImageUrl: IMG.brownieHome,
    displayOrder: 6,
  },
];

const MENU_ITEMS = [
  // Indian (8)
  {
    slug: 'paneer-butter-masala',
    name: 'Paneer Butter Masala',
    categorySlug: 'indian',
    priceInr: 295,
    isPopular: true,
    description: 'Char-grilled cottage cheese in velvety tomato-cashew gravy.',
    imageUrl: IMG.indian,
    customisationOptions: ['Regular', 'Extra Butter', 'Jain Prep'],
  },
  {
    slug: 'dal-makhani',
    name: 'Dal Makhani',
    categorySlug: 'indian',
    priceInr: 265,
    description: 'Slow-simmered black lentils finished with cream and roasted cumin.',
    imageUrl: IMG.indian,
    customisationOptions: ['Regular', 'Mild Spice'],
  },
  {
    slug: 'shahi-paneer',
    name: 'Shahi Paneer',
    categorySlug: 'indian',
    priceInr: 305,
    description: 'Soft paneer cubes in a saffron and cashew-almond cream sauce.',
    imageUrl: IMG.indian,
    customisationOptions: ['Regular', 'Extra Rich'],
  },
  {
    slug: 'kadhai-paneer',
    name: 'Kadhai Paneer',
    categorySlug: 'indian',
    priceInr: 290,
    description: 'Cottage cheese tossed with bell peppers and freshly pounded coriander.',
    imageUrl: IMG.indian,
    customisationOptions: ['Medium Spice', 'Spicy'],
  },
  {
    slug: 'butter-naan',
    name: 'Butter Naan',
    categorySlug: 'indian',
    priceInr: 65,
    description: 'Tandoor-baked leavened flatbread brushed with cultured butter.',
    imageUrl: IMG.indian,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'garlic-naan',
    name: 'Garlic Naan',
    categorySlug: 'indian',
    priceInr: 85,
    description: 'Crisp tandoori naan topped with roasted garlic and fresh coriander.',
    imageUrl: IMG.indian,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'jeera-rice',
    name: 'Jeera Rice',
    categorySlug: 'indian',
    priceInr: 175,
    description: 'Fluffy aged basmati rice tempered with toasted cumin seeds.',
    imageUrl: IMG.indian,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'veg-biryani',
    name: 'Veg Biryani',
    categorySlug: 'indian',
    priceInr: 285,
    description: 'Aromatic saffron basmati layered with spiced vegetables and mint raita.',
    imageUrl: IMG.indian,
    customisationOptions: ['With Raita', 'Extra Spicy'],
  },
  // Chinese (6)
  {
    slug: 'veg-hakka-noodles',
    name: 'Veg Hakka Noodles',
    categorySlug: 'chinese',
    priceInr: 225,
    isPopular: true,
    description: 'Wok-tossed noodles with crisp bell peppers, scallions, and soy.',
    imageUrl: IMG.chinese,
    customisationOptions: ['Medium', 'Extra Spicy'],
  },
  {
    slug: 'chilli-potato',
    name: 'Chilli Potato',
    categorySlug: 'chinese',
    priceInr: 215,
    description: 'Crispy potato fingers glazed in tangy honey-chilli sesame sauce.',
    imageUrl: IMG.chinese,
    customisationOptions: ['Crispy Dry', 'Honey Glaze'],
  },
  {
    slug: 'veg-manchurian',
    name: 'Veg Manchurian',
    categorySlug: 'chinese',
    priceInr: 235,
    description: 'Vegetable dumplings in savoury garlic-soy gravy or dry toss.',
    imageUrl: IMG.chinese,
    customisationOptions: ['Gravy', 'Dry'],
  },
  {
    slug: 'spring-rolls',
    name: 'Spring Rolls',
    categorySlug: 'chinese',
    priceInr: 195,
    description: 'Golden-fried pastry rolls stuffed with julienned veggies and glass noodles.',
    imageUrl: IMG.chinese,
    customisationOptions: ['With Sweet Chilli'],
  },
  {
    slug: 'schezwan-fried-rice',
    name: 'Schezwan Fried Rice',
    categorySlug: 'chinese',
    priceInr: 235,
    description: 'Fragrant wok-fried rice tossed in house-made fiery Schezwan sauce.',
    imageUrl: IMG.chinese,
    customisationOptions: ['Medium', 'Fiery'],
  },
  {
    slug: 'chilli-paneer',
    name: 'Chilli Paneer',
    categorySlug: 'chinese',
    priceInr: 275,
    description: 'Crisp paneer tossed with onions, capsicum, and green chilli soy glaze.',
    imageUrl: IMG.chinese,
    customisationOptions: ['Dry', 'Gravy'],
  },
  // Italian (6)
  {
    slug: 'margherita-pizza',
    name: 'Margherita Pizza',
    categorySlug: 'italian',
    priceInr: 285,
    description: 'San Marzano tomato base, fresh mozzarella, and sweet basil leaves.',
    imageUrl: IMG.margheritaPizza,
    customisationOptions: ['Classic Crust', 'Thin Crust'],
  },
  {
    slug: 'farmhouse-pizza',
    name: 'Farmhouse Pizza',
    categorySlug: 'italian',
    priceInr: 345,
    isPopular: true,
    description: 'Hand-stretched crust topped with roasted peppers, olives, and mozzarella.',
    imageUrl: IMG.farmhousePizza,
    customisationOptions: ['Classic Crust', 'Extra Cheese'],
  },
  {
    slug: 'cheese-burst-pizza',
    name: 'Cheese Burst Pizza',
    categorySlug: 'italian',
    priceInr: 385,
    description: 'Double-layered molten cheese crust topped with herbs and sweet corn.',
    imageUrl: IMG.farmhousePizza,
    customisationOptions: ['Regular', 'Jalapeño Add-on'],
  },
  {
    slug: 'white-sauce-pasta',
    name: 'White Sauce Pasta',
    categorySlug: 'italian',
    priceInr: 295,
    description: 'Penne tossed in creamy garlic parmesan béchamel with broccoli and corn.',
    imageUrl: IMG.heroTable,
    customisationOptions: ['Penne', 'Fusilli'],
  },
  {
    slug: 'red-sauce-pasta',
    name: 'Red Sauce Pasta',
    categorySlug: 'italian',
    priceInr: 275,
    description: 'Slow-simmered arrabbiata tomato basil sauce with olives and herbs.',
    imageUrl: IMG.heroTable,
    customisationOptions: ['Mild', 'Arrabbiata Spicy'],
  },
  {
    slug: 'garlic-bread',
    name: 'Garlic Bread',
    categorySlug: 'italian',
    priceInr: 165,
    description: 'Toasted artisan baguette slices brushed with herb garlic butter.',
    imageUrl: IMG.margheritaPizza,
    customisationOptions: ['Plain', 'With Cheese'],
  },
  // South Indian (6)
  {
    slug: 'masala-dosa',
    name: 'Masala Dosa',
    categorySlug: 'south-indian',
    priceInr: 185,
    description: 'Crisp fermented rice crepe filled with spiced potato masala and chutneys.',
    imageUrl: IMG.southIndian,
    customisationOptions: ['Regular', 'Ghee Roast'],
  },
  {
    slug: 'plain-dosa',
    name: 'Plain Dosa',
    categorySlug: 'south-indian',
    priceInr: 145,
    description: 'Golden crisp crepe served with coconut chutney and piping hot sambhar.',
    imageUrl: IMG.southIndian,
    customisationOptions: ['Regular', 'Ghee Roast'],
  },
  {
    slug: 'idli-sambhar',
    name: 'Idli Sambhar',
    categorySlug: 'south-indian',
    priceInr: 135,
    description: 'Three pillowy steamed rice cakes paired with lentil sambhar and chutneys.',
    imageUrl: IMG.southIndian,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'onion-uttapam',
    name: 'Onion Uttapam',
    categorySlug: 'south-indian',
    priceInr: 175,
    description: 'Thick savoury rice pancake topped with caramelised onions and green chillies.',
    imageUrl: IMG.southIndian,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'medu-vada',
    name: 'Medu Vada',
    categorySlug: 'south-indian',
    priceInr: 145,
    description: 'Crisp golden lentil doughnuts with peppercorn and curry leaf aroma.',
    imageUrl: IMG.southIndian,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'filter-coffee',
    name: 'Filter Coffee',
    categorySlug: 'south-indian',
    priceInr: 95,
    description: 'Traditional South Indian decoction coffee frothed with steamed milk.',
    imageUrl: IMG.coldCoffee,
    customisationOptions: ['Regular Sugar', 'Less Sugar'],
  },
  // Beverages (8)
  {
    slug: 'iced-americano',
    name: 'Iced Americano',
    categorySlug: 'beverages',
    priceInr: 155,
    description: 'Double-shot house espresso poured over chilled water and crystal ice.',
    imageUrl: IMG.icedMocha,
    customisationOptions: ['Black', 'With Sugar Syrup'],
  },
  {
    slug: 'cold-coffee',
    name: 'Cold Coffee',
    categorySlug: 'beverages',
    priceInr: 185,
    description: 'Creamy blended café cold coffee finished with cocoa dusting.',
    imageUrl: IMG.coldCoffee,
    customisationOptions: ['Classic', 'Oat Milk'],
  },
  {
    slug: 'iced-mocha',
    name: 'Iced Mocha',
    categorySlug: 'beverages',
    priceInr: 195,
    description: 'Rich dark chocolate ganache shaken with espresso and chilled milk.',
    imageUrl: IMG.icedMocha,
    customisationOptions: ['Regular Milk', 'Oat Milk'],
  },
  {
    slug: 'classic-lemonade',
    name: 'Classic Lemonade',
    categorySlug: 'beverages',
    priceInr: 135,
    description: 'Freshly squeezed lime, mint leaves, and sparkling soda over ice.',
    imageUrl: IMG.lemonadeMatcha,
    customisationOptions: ['Sweet', 'Salted'],
  },
  {
    slug: 'strawberry-smoothie',
    name: 'Strawberry Smoothie',
    categorySlug: 'beverages',
    priceInr: 205,
    description: 'Blended ripe strawberries with chilled yogurt and honey.',
    imageUrl: IMG.coldCoffee,
    customisationOptions: ['Standard'],
  },
  {
    slug: 'chocolate-milkshake',
    name: 'Chocolate Milkshake',
    categorySlug: 'beverages',
    priceInr: 215,
    description: 'Thick Belgian chocolate shake topped with cocoa nibs.',
    imageUrl: IMG.coldCoffee,
    customisationOptions: ['Regular', 'With Ice Cream'],
  },
  {
    slug: 'iced-matcha-latte',
    name: 'Iced Matcha Latte',
    categorySlug: 'beverages',
    priceInr: 215,
    isPopular: true,
    description: 'Ceremonial-grade matcha whisked over chilled milk and ice.',
    imageUrl: IMG.icedMatcha,
    customisationOptions: ['Regular Milk', 'Oat Milk'],
  },
  {
    slug: 'hazelnut-cappuccino',
    name: 'Hazelnut Cappuccino',
    categorySlug: 'beverages',
    priceInr: 175,
    description: 'Velvety micro-foam poured over double espresso and roasted hazelnut.',
    imageUrl: IMG.coldCoffee,
    customisationOptions: ['Regular Milk', 'Oat Milk'],
  },
  // Desserts (5)
  {
    slug: 'chocolate-brownie',
    name: 'Chocolate Brownie',
    categorySlug: 'desserts',
    priceInr: 185,
    description: 'Warm fudgy dark chocolate brownie served with vanilla gelato.',
    imageUrl: IMG.brownie,
    customisationOptions: ['With Gelato', 'Warm Plain'],
  },
  {
    slug: 'cheesecake',
    name: 'Cheesecake',
    categorySlug: 'desserts',
    priceInr: 245,
    description: 'Velvety baked New York-style cheesecake on a crisp biscuit base.',
    imageUrl: IMG.brownie,
    customisationOptions: ['Berry Compote', 'Salted Caramel'],
  },
  {
    slug: 'waffles',
    name: 'Waffles',
    categorySlug: 'desserts',
    priceInr: 225,
    description: 'Crisp Belgian waffles drizzled with dark chocolate and maple syrup.',
    imageUrl: IMG.brownie,
    customisationOptions: ['Nutella', 'Maple Butter'],
  },
  {
    slug: 'chocolate-lava-cake',
    name: 'Chocolate Lava Cake',
    categorySlug: 'desserts',
    priceInr: 195,
    description: 'Warm sponge cake with a molten dark chocolate centre.',
    imageUrl: IMG.brownie,
    customisationOptions: ['With Ice Cream'],
  },
  {
    slug: 'ice-cream-sundae',
    name: 'Ice Cream Sundae',
    categorySlug: 'desserts',
    priceInr: 215,
    description: 'Triple-scoop sundae layered with hot fudge, nuts, and wafer crunch.',
    imageUrl: IMG.brownie,
    customisationOptions: ['Classic Fudge'],
  },
];

const BLOG_POSTS = [
  {
    slug: 'iced-coffee-to-matcha-beverage-trends',
    tag: 'Beverage Trends • 4 min read',
    title: 'From Iced Coffee to Matcha: Beverage Trends You Should Try',
    authorName: 'By Espresso Bar · Nov 2026',
    featuredImageUrl: IMG.icedMocha,
    excerpt: 'Why cold-whisked matcha and slow-steeped iced mochas lead afternoon coffee runs.',
    sections: [
      {
        heading: 'Matcha Meets Espresso',
        body: 'Our Iced Matcha Latte and classic Cold Coffee remain the top two afternoon picks across all tables.',
      },
      {
        heading: 'Small-Batch Ice & Oat Pairings',
        body: 'Pairing ceremonial matcha with velvety oat milk softens grassy notes while keeping the finish crisp and refreshing.',
      },
    ],
    publishedAt: new Date('2026-11-20'),
  },
  {
    slug: 'gen-z-cafe-culture-more-than-just-food',
    tag: 'Café Life • 5 min read',
    title: 'Gen-Z Café Culture: More Than Just Food',
    authorName: 'By Crave Culture Editorial Team · Nov 2026',
    featuredImageUrl: IMG.heroTable,
    excerpt: 'How modern cafés became the third place for remote work and comfort food.',
    sections: [
      {
        heading: 'The Rise of the Third Place',
        body: 'Cafés today bridge home and campus—offering playlist-driven energy, power outlets at every booth, and shareable plates.',
      },
      {
        heading: 'Aesthetic Meets Honest Value',
        body: 'Great plating should not mean inflated prices. Our menu is built for everyday hangouts.',
      },
    ],
    publishedAt: new Date('2026-11-18'),
  },
  {
    slug: 'perfect-cafe-date-food-coffee-good-vibes',
    tag: 'Kitchen Stories • 3 min read',
    title: 'The Perfect Café Date: Food, Coffee and Good Vibes',
    authorName: 'By Crave Culture Editorial Team · Nov 2026',
    featuredImageUrl: IMG.brownie,
    excerpt: 'Sharing wood-fired pizza, warm chocolate brownies, and unhurried conversation.',
    sections: [
      {
        heading: 'The Ideal Shareable Order',
        body: 'Start with Garlic Bread and Iced Mocha, split a Farmhouse Pizza, and finish with our warm Chocolate Brownie.',
      },
    ],
    publishedAt: new Date('2026-11-15'),
  },
  {
    slug: 'why-crave-culture-favourite-cafe-spot',
    tag: 'Café Guide • 4 min read',
    title: 'Why Crave Culture Is Becoming Your New Favourite Café Spot',
    authorName: 'By Crave Culture Editorial Team · Nov 2026',
    featuredImageUrl: IMG.ambience,
    excerpt: 'Warm lighting, reliable Wi-Fi, and six multi-cuisine kitchens under one welcoming roof.',
    sections: [
      {
        heading: 'More Than Just a Coffee Run',
        body: 'Whether you are dropping in between classes or wrapping up a remote workday, the space adapts to your pace without rushing your table.',
      },
      {
        heading: 'Multi-Cuisine Comfort',
        body: 'Pair an Iced Matcha Latte with freshly baked Farmhouse Pizza or classic Paneer Butter Masala—made fresh to order every time.',
      },
    ],
    publishedAt: new Date('2026-11-12'),
  },
  {
    slug: 'exploring-best-multi-cuisine-food-experience',
    tag: 'Kitchen Notes • 4 min read',
    title: 'Exploring the Best Multi-Cuisine Food Experience',
    authorName: 'By Chef Desk · Nov 2026',
    featuredImageUrl: IMG.indian,
    excerpt: 'From tandoori naan and wok-tossed noodles to crisp dosas—how we keep every kitchen authentic.',
    sections: [
      {
        heading: 'Dedicated Stations, Fresh Ingredients',
        body: 'Each cuisine station operates with its own spices, doughs, and batters so flavours stay distinct and true.',
      },
    ],
    publishedAt: new Date('2026-11-09'),
  },
  {
    slug: 'instagram-worthy-cafe-experiences-food-trends',
    tag: 'Trends • 4 min read',
    title: 'Instagram-Worthy Café Experiences and Food Trends',
    authorName: 'By Crave Culture Editorial Team · Nov 2026',
    featuredImageUrl: IMG.farmhousePizza,
    excerpt: 'Natural daylight, ceramic plating, and colourful beverages that look as good as they taste.',
    sections: [
      {
        heading: 'Crafted for Daylight',
        body: 'Warm Cream ceramics and Forest Green accents let the vibrant colours of fresh basil, saffron, and matcha shine.',
      },
    ],
    publishedAt: new Date('2026-11-05'),
  },
];

const GALLERY_PHOTOS = [
  { imageUrl: IMG.heroTable, title: 'Sunlit Café Table Spread', category: 'Interiors', displayOrder: 1 },
  { imageUrl: IMG.ambience, title: 'Forest Green Banquettes & Oak Tables', category: 'Interiors', displayOrder: 2 },
  { imageUrl: IMG.aboutCraft, title: 'Fresh Herbs & Roasted Beans', category: 'Interiors', displayOrder: 3 },
  { imageUrl: IMG.farmhousePizza, title: 'Wood-Fired Farmhouse Pizza', category: 'Food', displayOrder: 4 },
  { imageUrl: IMG.indian, title: 'Paneer Butter Masala & Naan', category: 'Food', displayOrder: 5 },
  { imageUrl: IMG.southIndian, title: 'Crisp South Indian Masala Dosa', category: 'Food', displayOrder: 6 },
  { imageUrl: IMG.chinese, title: 'Wok-Tossed Veg Hakka Noodles', category: 'Food', displayOrder: 7 },
  { imageUrl: IMG.brownie, title: 'Warm Chocolate Brownie & Gelato', category: 'Food', displayOrder: 8 },
  { imageUrl: IMG.lemonadeMatcha, title: 'Layered Iced Matcha Latte', category: 'Beverages', displayOrder: 9 },
  { imageUrl: IMG.coldCoffee, title: 'House Frothy Cold Coffee', category: 'Beverages', displayOrder: 10 },
  { imageUrl: IMG.icedMocha, title: 'Afternoon Iced Mocha & Cold Brew', category: 'Beverages', displayOrder: 11 },
  { imageUrl: IMG.margheritaPizza, title: 'Classic Margherita Pizza', category: 'Food', displayOrder: 12 },
];

const TESTIMONIALS = [
  {
    guestName: 'Aarav S.',
    quote:
      'My go-to spot between college lectures. The Cold Coffee and Chilli Potato combo never misses, and the playlists are always on point.',
    rating: 5,
    isFeatured: true,
  },
  {
    guestName: 'Meera K.',
    quote:
      'Finally a café where everyone in the group finds what they want—Masala Dosa for mom, White Sauce Pasta for me, and great desserts.',
    rating: 5,
    isFeatured: true,
  },
  {
    guestName: 'Rohan & Tanya',
    quote:
      'Warm lighting, super friendly staff, and the Iced Matcha Latte tastes genuinely balanced. Easily our favourite weekend hangout.',
    rating: 5,
    isFeatured: true,
  },
];

export const seedDatabase = async () => {
  // 1. Site Settings
  await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { upsert: true, new: true }
  );

  // 2. Admin & Sample Guest User
  const adminEmail = env.ADMIN_EMAIL.toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      email: adminEmail,
      passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 10),
      fullName: env.ADMIN_NAME,
      phone: '9876543210',
      role: 'admin',
    });
  }

  const guestEmail = 'guest@craveculture.in';
  const existingGuest = await User.findOne({ email: guestEmail });
  if (!existingGuest) {
    await User.create({
      email: guestEmail,
      passwordHash: await bcrypt.hash('Guest@2026', 10),
      fullName: 'Aarav Sharma',
      phone: '9876501234',
      defaultAddress: '22, 12th Main Road, Indiranagar, Bengaluru',
      role: 'customer',
    });
  }

  // 3. Categories
  const categoryMap = {};
  for (const cat of CATEGORIES) {
    const doc = await MenuCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    categoryMap[cat.slug] = doc;
  }

  // 4. Menu Items (39 items across 6 cuisines)
  const itemCount = await MenuItem.countDocuments();
  if (itemCount === 0) {
    for (const item of MENU_ITEMS) {
      const catDoc = categoryMap[item.categorySlug];
      await MenuItem.create({
        category: catDoc._id,
        categoryName: catDoc.name,
        categorySlug: catDoc.slug,
        name: item.name,
        slug: item.slug,
        description: item.description,
        priceInr: item.priceInr,
        isVeg: true,
        isPopular: Boolean(item.isPopular),
        isAvailable: true,
        imageUrl: item.imageUrl,
        customisationOptions: item.customisationOptions,
      });
    }
  }

  // 5. Blog Posts
  const blogCount = await BlogPost.countDocuments();
  if (blogCount === 0) {
    await BlogPost.insertMany(BLOG_POSTS);
  }

  // 6. Gallery Photos
  const galleryCount = await GalleryPhoto.countDocuments();
  if (galleryCount === 0) {
    await GalleryPhoto.insertMany(GALLERY_PHOTOS);
  }

  // 7. Testimonials
  const testimonialCount = await Testimonial.countDocuments();
  if (testimonialCount === 0) {
    await Testimonial.insertMany(TESTIMONIALS);
  }

  // 8. Initial Realistic Orders (only if empty)
  const orderCount = await Order.countDocuments();
  if (orderCount === 0) {
    const allItems = await MenuItem.find();
    const bySlug = Object.fromEntries(allItems.map((i) => [i.slug, i]));
    if (bySlug['farmhouse-pizza'] && bySlug['cold-coffee'] && bySlug['masala-dosa']) {
      await Order.insertMany([
        {
          orderCode: 'CC-482910',
          customerName: 'Aarav S.',
          customerPhone: '9876501234',
          customerEmail: 'guest@craveculture.in',
          fulfillmentType: 'pickup',
          items: [
            {
              menuItem: bySlug['farmhouse-pizza']._id,
              slug: 'farmhouse-pizza',
              nameSnapshot: 'Farmhouse Pizza',
              unitPriceInr: 345,
              quantity: 1,
              customisationNote: 'Classic Crust',
            },
            {
              menuItem: bySlug['cold-coffee']._id,
              slug: 'cold-coffee',
              nameSnapshot: 'Cold Coffee',
              unitPriceInr: 185,
              quantity: 1,
              customisationNote: 'Classic',
            },
          ],
          subtotalInr: 530,
          taxInr: 27,
          grandTotalInr: 557,
          paymentMethod: 'upi',
          paymentStatus: 'paid',
          orderStatus: 'preparing',
        },
        {
          orderCode: 'CC-482909',
          customerName: 'Meera K.',
          customerPhone: '9876511122',
          fulfillmentType: 'pickup',
          items: [
            {
              menuItem: bySlug['masala-dosa']._id,
              slug: 'masala-dosa',
              nameSnapshot: 'Masala Dosa',
              unitPriceInr: 185,
              quantity: 1,
              customisationNote: 'Ghee Roast',
            },
            {
              menuItem: bySlug['filter-coffee']._id,
              slug: 'filter-coffee',
              nameSnapshot: 'Filter Coffee',
              unitPriceInr: 95,
              quantity: 1,
              customisationNote: 'Regular Sugar',
            },
          ],
          subtotalInr: 280,
          taxInr: 14,
          grandTotalInr: 294,
          paymentMethod: 'upi',
          paymentStatus: 'paid',
          orderStatus: 'ready',
        },
        {
          orderCode: 'CC-482908',
          customerName: 'Rohan & Tanya',
          customerPhone: '9876599988',
          fulfillmentType: 'delivery',
          deliveryAddress: '45, HAL 2nd Stage, Indiranagar, Bengaluru',
          items: [
            {
              menuItem: bySlug['paneer-butter-masala']._id,
              slug: 'paneer-butter-masala',
              nameSnapshot: 'Paneer Butter Masala',
              unitPriceInr: 295,
              quantity: 1,
              customisationNote: 'Regular',
            },
            {
              menuItem: bySlug['garlic-naan']._id,
              slug: 'garlic-naan',
              nameSnapshot: 'Garlic Naan',
              unitPriceInr: 85,
              quantity: 2,
              customisationNote: 'Standard',
            },
          ],
          subtotalInr: 465,
          taxInr: 23,
          grandTotalInr: 488,
          paymentMethod: 'card',
          paymentStatus: 'paid',
          orderStatus: 'completed',
        },
      ]);
    }
  }

  // 9. Sample contact message if empty
  const contactCount = await ContactMessage.countDocuments();
  if (contactCount === 0) {
    await ContactMessage.create({
      name: 'Neha Verma',
      email: 'neha.verma@example.com',
      phone: '9845012345',
      subject: 'Group Brunch Reservation for 8',
      message: 'Hi Crave Culture team, would love to reserve a corner table for 8 guests this Sunday at 11:30 AM.',
      status: 'new',
    });
  }

  console.log('Database seed verified successfully.');
};

// Allow standalone execution: npm run seed
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  import('../config/db.js').then(async ({ connectDB }) => {
    await connectDB();
    await seedDatabase();
    process.exit(0);
  });
}
