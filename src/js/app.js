
'use strict';
const SUPABASE_URL = "https://exulmefyudxtvybadnds.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4dWxtZWZ5dWR4dHZ5YmFkbmRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg5NTgyNTMsImV4cCI6MjEwNDUzNDI1M30.bsFEzJIcB622-THJzqTYi0rbr7GYO0iS1aAhR5khsLI";
// جلسة محك مستقلة عن إنجاز: مفتاح تخزين خاص بها، فالدخول من محك لا يفتح إنجاز ولا الخروج منه يُخرج من إنجاز
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { storageKey: 'mihak-auth-v1', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
const C = window.EXAM_CURRICULUM;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DRAFT_KEY = 'enjaz_exam_draft_v1';
const PREF_KEY = 'enjaz_exam_prefs_v1';
const GRADE_EN = { wc1: 'First Primary Grade', wc2: 'Second Primary Grade', wc3: 'Third Primary Grade', tg1: 'Fourth Primary Grade', tg2: 'Fifth Primary Grade', tg3: 'Sixth Primary Grade', sg1: 'First Intermediate Grade', sg2: 'Second Intermediate Grade', sg3: 'Third Intermediate Grade' };
const L = 'abcd';
let EXAM = null;
// نموذجان للاختبار: أ (الأساسي) و ب (أسئلة بديلة مختلفة). EXAM هو النموذج المعروض حالياً.
let FORMS = []; let CUR = 0;
function EXAM_FORMS() { return FORMS; }
const LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAVAAAAC0CAYAAADCSnT5AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAAIdUAACHVAQSctJ0AABtsSURBVHhe7d0JdGRllQfwalmVpUWW7lQQj+OMBxcU0XE/4C6eOQNHpT2jLElaxPW4jCKKQDU4QkPqvUorW8irfU0wqap0EhfOGJLgroiCg8OAcHQcEUURGsFm6fm+l/sq36u6b6lKVVKp9/+dc6Hr++59tX3v5lXqpSoEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQs7ZW09X+curpY6uZffL/feXkp2kKIJDC5eQTcl+wQgxtWp4BIH3VzIJsmk7RV06dS6kAgdBfTT3J7QtWhCKhZ1AqBFm4kn6IWyD1EZ5OVqgEoKdx65+Lzcnks6kEgihcTY9wC8MpjqmObaFSd9OjzwpPZ3eKI9urQsnkwTQKsCb6K+lrufUrXkldSCmOuDq3oDIIIm5BeAWVsvqqqQu4Ghlbp1IXURpAx3Brrz4otUF4Mn0xl+8WW8vJy6kcgiRcyXycWxBeQeUN+srpu7h8NcKV9D2UDtB2Yk3v5dZdffSXU3uoxIbL9RNUDkHSN5X+HbcYvOLQ6dGjaBM14enU57hcLrZW0wNU5i4ZOThkaB8LxfXrxf/fS6PQ6+LRL4USsX22SOrX0Kyjo8vJE7n15hRbvpU5hEpruDw/QeUQJP3VzFPcYvCKY6qpl9Emarg8t6Ay3ujOzQ07kBrQmyKRA9nnW42rI4dSdoP+StL1XfP66K+k76XSGi7PT1A5BIl4GfNTbjF4BZWviESeweW5BVU2ygw/n91x6gPn4vUe7nnmwgG3zryCSmu4HD9B5RAkfZPZk7jF4BVUXnPsVOoTXJ5bbJ1On0LldtwO4xTQOxLa4+xzzIWhyZPZG3DrzCuotIbL8Qr5So7KIWi4BeEW/VOp+6m0JlxJDXG5bhEu506k8hUJ/ZfsDuMUxvDJVAkbHff8ugWDW2deQaUr5iP7c3lucaRhHEbVEDRHTaVfyC0Kp6CyBlyuW1CZHbejuIWhPUmV0E0yw8eII8rbQ4Z+Zyj5leNp1Nnw8CHs8+sWYztfRNU1feX0z7m15hR91dT7qdTG7x+WyOirpP9CZRBUW6vZs7jFUR+hiYn9qKQBl+8WVGbH7She4WZi52bz5Z6aH48+TrPQbiMjW2yPtRrGVa+jrEaj2ilsjVsYse1UbcOtNaegElZfNf0XrkaNcDn1BKVD4I2OHsAtEhniJ/UPKMvR1q+nTuZquTh6IrmVyuy4HcUrnMT1a9h8K66+ir8N0BrjyjD7OKsRH34xZTfi8t1CHuUyttwYfw235urjOdldh1OJo3A583quVoZc75QG0Og5kzccS//0bWslWeAWmxrip/bnKL0Rt6O4haHdRZV2kcj+bH59QPtwjy8XTrhct3BxZMEIc2vPCnnWCKUCdJcjpkeP4xatjCMmRjdTGm9Mj7E7i1NkPttwIrRJ/m6Uy68PQ/8hVcBq3LDzWPbx5WIiciBV2SX0JTafi7h+H1W5kuutv5ophcvpH4UrKYOGAXoYt8NwEdcfoopGXL5TwOrFtU+yjy0b2rVU1YjNZwIAXHA7jRrxmPt5d1yNU8DqxbWz2MeWi3jU/YM33M4H9XreAYAY0Z+xO5ERu4AynHF1TgGr5/d3zjL8OO+8A0KG9teVOv1h81QnAGhJc3+2acT22HZap2jmA0qM6CvEf4Px56MJcaS3/Pg8LY4uz6FRd/WPrVMAwAbA7bz14Qf3htQNMfYE7A1vTNMa7quMeHQvZTiT72xztWrg8wsANgivv27xg6uzIhnrva9y4O6nFaPaxyjLzSa2VgaaJwTB0NLsV4eW5m45Z2EmHtrXA4ve0C6w7cip4XfRjLtduw6y1TVGb72hEdfizH1cCYcP8HA0Gj2e+3PLjWj70kxi+9LcPlvMz5xP0wCh0ODizOMNi4SCUpoWrqRO6yun30kXN5bRq97GNhI1eomh/569j2psIFsmjZeq36oZLqcfa+W7ubj9QQ1KgyDjFkZ9vHJ09ABKdyVPXlZPnlcjNDHBn0TdjVK7XsA2ETV6Sdzj79E30GcI9JeTe7j1J6O/kvwvSvPE7QdcUDoE0fabdz/NLQouqMTRkRX3P6GT4fnXSN2EayRWxKO+d8QNg7ufVmyQ32H2Vb2/piY8lZ6idEcDi7sf4vYBLoYWZr5AZRAkp87tOohbEE5xzsLuV1Mpi1usXFB69xvTv8w2Exm9iruvCe2LNLs2JiIHhqup9/VVMp+UP5Rp1BduvXFB6Y649e8WVAZBsn1h9iZuMTjFwNLMb6m0wZZy8k3cQuXiiOn0cVTmLpk8uL42XI5/g2bXxtjIFvMNFKuZGNqfaKZ3mX/bHr1J3NcP0ciaqX++rTh6/mrH70Ky9E+lq1wtF1un0u+hMha3/t2CyiBIhm6e8f3y3QoqbdBfySxxC5WL/kp6nMochacT/8rVWkFp0EO451kNt8+jlfqr6d9wdVz0V1JlKmNxa98tqAyCZGhh993cYnCKwcUZxw/w6KukbuMWKhfhSnqOyhxxdWr0l1PNnVaznvRLHwnFLv17SNsxSiOdNXLpUyL21eLaCPvZmd0k7PMLDimdFa6kbudquAhXkpdQGYtb/25BZRAkZy/MnM4tBqcYWprZSaUN+qqJC7iFysXWqYTryye/3xYaioS6+3Md9chHbI3Mik7irk/Gtm2uR2/rjXt+uaB01pbM8CFcDRfyA8SpjMWtf6cQByJ7qAyChlsQTkEljriFygWlO+JquOivZD5DJd2Ja2QyYjt+TBntdeWVh7HXJ0OPOH/8Xxfgnl8ujqy4f4EbV8MFpTs6Z3HuZdw+wEVP/MEJtMbvQhlcmD2XShyJl2FXcItVDfHy3fMvOLg6LvqmUpdRSff5yhe3sI3Mik7QIqey12VFF+OeXy4o3c0mrk4NmbOc6m5wcfY73L6ghtgv3kLpEFRDS9Nv5BaHFUOLcx+lVE99U+k0t2hliDmd0lz1l9OPcvX14fvdfPlnmYZ+t/kuejz24Jp8H1Jk24FsE7OiU7jrMiMyTRmdM6YbK6c+UYyO/DPNupJf0MY9x/VB6Z76yunH62v7K+kHaNq3s5aqb+f2CRlnjI8/k9IARCNdnLtcXSBDi7vHaKpp/dWVU0r8vOuu8vpOGyso3V1S5z9hKBG7hzI6h21kIrSL30wZ7Tdy6YMN1yej0+La95jHeDmuc/kyOUvE+/vYw9NpPx9o0jED8zMnnrVQfT5dBOhe4XL6Tm4nsmLrePxoSnXm9RFrKf0llNkpmxqbWeQXNNc5IxeXa9enR5o+6moJ9/iq4UNfJfVu7rmWEa6mfkJpAOCHfMnP7UzmJ6D7kdD/h92Z1Vgbm0LaZSfQv3uPob+DfWzVaEK4krnbeq77y6k/+n6+AaCNuB25PmD1jOhp7GOrBgBsMEbsD+zOrAa0B/fYqgEAG8zVkUPZndmKa656GWXCanGPrxVx7YOUBQAbSjx6C7tTd/snyl950T/Z3nzSdkzSTPfiHud49GKaBYAN6fqr7B+ObMReRzP+jUU/GkpoD4QS+n2hZPR4Gu0ctXlasWtHZz9WLhH9cd3j1NoZA2Paq0M3RF9IlwCCYWBx+q1Di7PfHFqcmR1YmnstDYP6cXZWxPUHabb9YpGH2QYqo1MS2qMN91GGoW/Yv/MeXJgdFev5ycGbZ/ZuX5yJ0nBLxD5xr+0c6YXdf6UpCLqhpd0vVxeHGmfOzx1LaU0ZWpq9q35bQzfP/ZmmN44xzfk75jv1uz0t8jjbPGV0Cnf/rNhgxA//T9evPSvOXpw+hdJ8keuf244Vg9/9Fv6UM8iG5udc/4xTxvvnp4+idF+4bahBaRsD11DU6ITYjg+zzVPbcS9ltFdCP4m9b1aMaSOU2fXO/s7ud3JrTo2zvjvp++P9uPr6OGV+HuepBhW3ILigdE+DC9M/4+rVGFiY2Uvp3Y9rKGp0SuzSxxoaaKd4/cVWQh+gzK7HrTcuKN3VwNLMA1wtF1QCQTKwNLuDWwxcnFapuH6MmIWr5YLSux/3+08r4vrvKKtz9MjnQ8OfPYQudQ53/6zYQLi1xgWlu+LqnIJKIEgGF2b/xi0GLgYXZ2JU5oqr5WJw4RsnUUlz5NHSWtI+80y2qcjoJfITqrj7mBh5O2V02qb+auoP5p9vVlNPtvLnm9vmJw7l1hoXp93ifUDA1TkFlUCQDC3O7OEWAxcDN8/6+ig6rpaLgcXZN1CJL+Gp1P3W30dbcVT2+j6a7iz5oSP1jWX0PF/fk7/BbAoZ0T+Z90+++75Gn2Ifnkx+vP65lbG1mnT8EkMn3FrjgtJdcXVOQSUQJAM37x7mFgMXZ3zve74++5Cr5YLSfemvZh7mdjAZx1THtlAabFDc82pF+JuJ51KaL9xa44LSXQ0t+P/SRSqBoOEWAxeU7mn7wtw9XH19ULo38ZKd27HUoEzYgMQPx1u551QNSvVlcGHmIm69qXH2wu53UrqrgfnkwVx9fZw6N3cQlUDQDCzMnM8tCjXO/MHc4ZTuC7cNNSjNl75y4gPcTqUGpYJF37ErFNvx09BI5N9opGv1l1N7uOdUDUr1bWhx939y607G4OLsDKX5Mrg0+wluO1YMLc29m1IhqM6Znx3iFoeMDyzNHEFpTRlYnHmoYXs37276q4i3TqbO4XYqNSi1e63V6UhS/XV1+vpWqd/jg7NlUGpTBubLzx5YmHvUWnvy36/8ifs3cTo5cy57uG0dU+D8T7CRX5A1sDRz4+DiTG77Ld8O0/CqnDIf2X/bTROb6WLzxKLndio1KLM7cQ1NRieMRPaw17XrsvMooytxz6kVfeXUBZQGAK3om2r8gjArtpSTb6K07sQ1NBmdeIebux4rulh/JTXNPbfi5f0TlAIAqyG/2qF+BxNHJ55ftbzuuGYmQ37tcbtx1yNDj9xHGZ0TiRxI/2rJUZPZvnAls9d8bsupp0VT7e7v/AcILCN28sr5nDtb//WCH1xDk9EJ+oWvWrPrstygn157LM3zR7USzQBAzzH079t2eBny80I75WtfOLKhoUUjnfusTLlt9brkyfGdVP9YypDfiQ8APYjb4WV02kjkODN6SUL7MPtYxqPXUQYA9BRuh5cBzbtefxX7WCair6cMAOgp3A5v6LtpFprFPZ4A0LM22Xd47REah1bFYxl6LOdoBAAAAAAAACBQ9EsuNk9F0iN30QgAAHgaufQJ2/mcy+d0AgCAp/rmKUO/uEqzAADAuuKiE9gGOhL5FWUAAIAjroFqF72cZgEAwNHIJdtszRNvJAEANCkSeRb9CwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgS8RjM6FEbF8tguIG/fTafY7rXzDHkpGDV8ZiD5pjTqw8Gflrj6DRFeq8oV9Lo6ujbtMS1x5pGGsHQ7+bvT6VETu/Nm/EXkejAAES1AZqaE833O8xfaphzImatxYN1LjyMNs2d16w2RxXx+IjXzbH2sFPA1Xn5eMJEDiBbaCxK5X7PW6Oxb9ydG3MqyGs1K7vEaj6g6CdfB2BRiu1+XjsSzQKECBBbaCrpT5ma9VA15KfBgoQeGigrVEfMzRQgIBCA22N+pihgQIEFBpoa9THDA0UoIPUhdhMxLX7Q/Hox2kr/qj1fnRTA40Pf13c58dtt6fZaJWh/ai2jbj+BI06U6+z0w10587N4nH5rW2bfsOJV46fBqrOx/WnaNRZJLK/yLvPVuc3IMC4BdFsxLXbaWvu1Bo/uqGBxmM/tN2G1USrurWBqttpJZx45bS7gaq5rQQEGLcgWgvvn/Jqvh/r3UAT2l7b9a82WtVtDVQ9qX814cQrp10NtNP3AwJgNYtBPddOxpj+vzTDU3P9WM8Gauh32q7b0CZpZu11WwNV62Vce0XjdXDi+tdtdU7UnImJ/Wh0RbsaqJoj4/r/6KMZdwntUVsdBJi6EFpZDEb0ct/1fvMs69lA1es19I/Q6PropgYaj15nq29GNzXQuL7TltMMNFCoURdCq4tBrR/TrqbRRmqeH+vVQI3YRetyvU66qYGqtXHtqzTqTzc1UHXe0EZp1B80UKhRF0Kri0G+I2/Vx6P302ijZq9nvRqoep1x/VYaXT/d2kCb1a0NtFlooFCjLoRWF8OYflutXp7q46TZ6+mGBjqmGzS6ftBA7da7gRqxv62qHnqIuhBaXQxqAzW0J2m0UbPXgwa6DA3UDg0Uuoa6EFpdDLYjUGaxWpq9HjTQZUFuoLt2HUSjK5puoMwpdup8s9BAoUZdCK0uBrWBum3DT44KDXQZGqgdGih0DXUhIHovOtlAVxtO1Jy1aKCrDQgwbkEgeifQQNFAoYO4BYHonUADRQOFDlIXghH9K40CrB91TXIN1A91G1wDXQ0j9pht+xBg6kIwrngFjQKsH3VNtkrdhqHdSKPtoX7IjBH7BY1CIKkLDWC9fe3yI9uyJtuxDSfqtlO73kyjEDiG/qnaQohHnf+CqFnG8MmhZOzZdGnZqPzg3di76BIAL66rn7/q/v33bla20dkGCgElX9Z0YiEY+t9r2zS0wvLY8MrX9I5pfzfHADjWOpHRKvnXcLX1NjxAo+2hvnzvhnOEYZ1Yi0BGO6nbtbYd13/dMAZgiWu/Mj9DQV0j8hVLMxLaReKH9+9t2xgbvodmVy8de5Ft24noXpqBQBobOUv8d9PyhTZK6m+oLTJNe6Y5Jr9vxhozYtvNMQCLtTZkxPU/0mhzEvpbbNsZ0/6RZtojoZ1Q2/b1w6+hUQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAgKuZL+8zIFs+nIU+1GhE0VCPH8tnCE3Rx1Wh7LX34stNt7Hb5fP4I67abUSy+gKYa2PJcgtI9NZu/XvL58VPk7cxnixfSkM155513gJwfz46/mIYA2s/aYfzuNJFI5BluNc1sy4/VbK/dt2UtFPKlirzN4ofGkzTkqt33caM8Zl4NNGfknmfOZ/KfoCGA9rN2GBnZdP5yGnZUyBWfUmtouGZiYmI/+mdbrGZ7TrexmzV7m9t9H9u9vU7Jp/Nvk7fTqYECrAlrh/Gz41hHn4Xs+IBTfjFfvEQGXawpZot31kc+V7gtny+dSyksK5cu1hRyhY9Yt6EW2aLtqxuU8dp10lQD8bL5U7ls8edqjluNyL3VbXv1xP08s5gt3SFu96/zufxtxVTjy3Lxw+JA6zbTkKdm8y2FbOE0cXvM+2CLuu3lk/nj5bi4/fM01MCqpYsNRG1JPF53qMHly/WVy5W+LW7XXVzE4+NHU2qokCm8Xd5OcaT+gHX96jbFkec2cyxTvIGGbEZHRw8Qj8FNMqeQL/5MrOkzaMqmkCn+Qt2+Ffl04fvJZNL+hYkQPNYOY0UpW9JpqoE4+twrc7LZ7OFWPk3VuI2Lxf5QMVc83QqxY73XyhcNbJhSbbjtFfKFBWtcNOsLc7ncCYVU4SViG/9AKaaVnJWgqRrRzBatuUK2WBbb20VTjvdFymfzjzrNqbKJ7EnWdsz7nM6/UTTRz3PbHk+N98uxXK74AxryxG3HTTFdfI9VI47e/l19Psyo2554TF9JY7+loQb1NRb5u2s5ns+V/jubLfxLfVCaSeRZr2z+TzS2d6u3ydpONjvZR+m2Bip+EN9uBU2HCunCh8zt5YrfoKEaUfO0nBPXU8xmi+8wm+3ydcsx2+2yrlu9PTJKhVLtOZSNn9IhaKxFkEuV3mz9m6Zsar/7FDvgKhroA3TRRixaQ86n0+kjaaiG2541Jo/YaIjF1apE432DnJe/lqAhG7d6r21bmtmGuD/HycviCO3bNOTJbfscr/z6+VYbqHiuH5FjudzEiTTkyGpS8gchDdmIucfkPNdARSO7goZsnBqouK4n5fi4Nr78PV0KM1+E+GftO8Ks20YXGyg1EETqArD+LY5MrjMnFeJljrmI5b/b3UClZrbnlFvPK0/cnsflvGgSR9CQjVu917Yl8YNh2szLFT9IQzbiiMk8irWOnK0GWh9msgMu3wpKqRE/KP4gx0XzeQsNNaivbbWBcmNOvHLFXNsaqDnmcF1im6+Rc7lMvvYGnlcDlUescl7UnkpDECTqghKN8cXqZcu+ffs2ybFSpnSOvLzuDTRb+p01Ll+C0XADrla1mnmvWskrR+zcX5Xz+VyxKi+vHIHm7y7mx6NWmMkOvK5DZeWqjahe/fay2dJracx3A5W/G6wfcyIazxVeuWKuLQ20mC2+VY7lcsUf01ADs0YEXfRsoIZROUzO5zP539AQBEn9grEu57KFBA3JRfQ3NWe9G6hUyBduseasKOQKD9O0yRqniw1WM+9VK3nliJesHzBzciXzd55WAy1ki9Nmgg9e16GycjvdQNUjaRpylJNv3HnkirnGBlpYPvJrqoHmS7ocE0eNozTUwKwRQRd9N1C3HOhh9U8+d/Qg/y1+wppHn1I3NFDV5OTkMWLb5hsD8v807Fm7mnmvWskrJ58pmW9eiMb/fXm5WCw+17zcVQ209iaY7waayWSOqR9zItZVyStXzDU0UPFYvUuOFXLFa2jIhmug+aw8Q0SsETri55g1IugiGii44578WjMSxAJteLe52xqopT7Xq9bvvDzlhYZqvGol63Hk3rCQxI4cl/P5XD4mL4vH9Vhzu7li1kzwwc/tsFi5zTTQbdu27UdjHfkdqLjP1hGuY654HJ+Q8+rtFk36+WZdtnQrDdlwDVQ+j27XZf2qSp1HAwVX3JMvXoJZO40Zhez4WTRl2igNVJ5zKS+PjY09h4ZsvLYtjljOl/Pj2fHTaKjGq1YSj9MZMiefLd1LQzZWg6WLa9FAb5S5pVxphIYacNuTl53OVJCcaurHnHjlWvP1jV+OOd2ult5EotPLxONzGQ2hgYI7pyffGufmuq2BTmYmay8ZxQ61l4bZIwqV25yFyylkC0k/tZKVd8fEHbZTrvLZ/JfkeCFTvIuGOt5AJStf/JBkTwHjtieO9l4qxwrZ0rU0ZMPVFDLjp5o1ueJfaMiRaFwJmSsek4b1IcbM06FkcA3UjGLxRTRU49RAczl5rq951P8jGjJFIpH9re3RkAkNFFw5PfnJZPJgOS6axftoqKYbGqg1roa4rUWarhGNYrMtJ1/4JU05brueWl8flOKqmCvt4WplI6YU02oaqFdQukk8D+bpW25BqTXyVCsuTw1KrSkUlk8LcgpKM4nc93E5MkQTNm8v96uHUrZUexNKBg07NlBJ1Jyr1ijxGKXUoIECdAB2GgCAFqGBAgC0CA0UAKBFaKAAAC3I5XInmw00W/ozDQEAgJtsNnuadeRZ/2ejAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0LtCof8H7FE3mMTePQEAAAAASUVORK5CYII=';
// مكتبة صور الكلمات (من لوحات المعلم): اسم الكلمة ← صورة
/*@@include data/pic_lib.js@@*/
const picSlug = (w) => String(w || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// صور الإنجليزي: الأصلية في الملف + نمط ثانٍ في ملف pics-en2.js المنفصل (يُحمَّل بعد الصفحة)؛ يُختار أحدهما عشوائياً لكل صورة عند التوليد
const libImg = (w) => { const k = picSlug(w); const b = (window.PIC_LIB2 || {})[k]; return b && Math.random() < 0.5 ? b : PIC_LIB[k] || b || ''; };
// كلمات محسوسة يمكن تصويرها — كلمات الصور تُختار منها فقط
const PICTURABLE = new Set(["t-shirt", "abaya", "accident", "actor", "airplane", "airport", "amusement park", "apartment", "apple pie", "armchair", "aspirin", "athlete", "avocado", "baby", "backpack", "bags", "balcony", "bank", "bathroom", "beach", "beans", "bedroom", "beef", "belt", "bicycle", "blender", "blood donation", "board games", "boarding pass", "boots", "bowling", "breakfast", "briefcase", "broom", "bus stop", "business cards", "cabinet", "calligraphy", "camel", "camera", "camping", "castle", "cell phone", "cereal", "cheesecake", "cheetah", "chef", "chicken", "chocolate chip cookies", "chopsticks", "closet", "cloudy", "coat", "computer", "coral reefs", "corn", "cough", "crab", "crayon", "credit card", "crowd", "curtains", "dates", "desert", "desk", "diamond", "dinosaur", "director", "dishwasher", "dishwashing liquid", "diving", "doctor", "dolphin", "driver", "earrings", "elevator", "engineer", "eraser", "fever", "fire", "fish", "flour", "forests", "forks", "fossil", "fountain", "fries", "furniture", "garage", "garden", "gift", "glasses", "greeting cards", "guacamole", "hair dryer", "hang gliding", "headache", "headlights", "herbal tea", "highway", "hiking", "horse carriage", "horseback riding", "hose", "hospital", "hotel", "house", "jeans", "kabsa", "kitchen", "ladder", "lamb", "lamp", "laptop", "lawn mower", "living room", "luggage", "magazine", "majlis", "mall", "mango", "mechanic", "menu", "metro", "microwave", "microwave oven", "mobile clinic", "mountains", "museum", "mushrooms", "nail polish", "napkins", "necklace", "notebook", "nurse", "olive oil", "onions", "oven", "painting", "parade", "paragliding", "park", "parrot", "party", "passport", "pasta", "pedestrian crossing", "pencil", "peppers", "perfume", "photograph", "photographer", "pilot", "pineapple", "planetarium", "police officer", "pond", "post office", "radio", "rainy", "rearview mirror", "recipe", "refrigerator", "remote control", "resort", "restaurant", "rice", "rock", "salad", "salmon", "sandals", "sausage", "scissors", "scuba diving", "sculpture", "seat belt", "shark", "shirt", "shoes", "shomagh", "shorts", "shrimp", "skiing", "skyscraper", "snowy", "sofa", "soup", "souvenir", "space shuttle", "spoons", "squid", "steak", "steering wheel", "stomachache", "stop sign", "stove", "strawberries", "street", "studio", "subway", "suit", "suitcase", "sunny", "supermarket", "teapot", "television", "thief", "thobe", "ticket", "tickets", "tomatoes", "tombs", "toothache", "toothpaste", "tower", "toys", "traffic light", "train", "twins", "uniform", "vacuum cleaner", "video games", "waiter", "water park", "windshield wipers", "windy", "yogurt", "zookeeper"]);
// حروف يخلط بينها المتعلم العربي — تُستخدم بدائل في سؤال الإملاء
const CONF = { b: 'pd', p: 'bq', f: 'vp', v: 'fb', c: 'ks', k: 'cg', s: 'cz', z: 'sj', e: 'ia', i: 'ey', a: 'eo', o: 'ua', u: 'oa', g: 'jk', j: 'gy', d: 'tb', t: 'dk', m: 'nw', n: 'mr', r: 'ln', l: 'rt', h: 'kg', w: 'vm', y: 'ie', q: 'kg', x: 'ks' };

function toast(msg, ms = 3200) { const t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = 'none'; }, ms); }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }

// ===================== الدخول =====================
// الحساب نفسه (نفس مشروع Supabase) لكن الجلسة منفصلة: من دخل إنجاز يدخل محك تلقائياً عبر جسر آمن، والعكس لا يحدث.
const ENJAZ_KEY = 'sb-exulmefyudxtvybadnds-auth-token';
const VIA_KEY = 'mihak-via-enjaz'; const OUT_KEY = 'mihak-signed-out';
function lsFlag(k, v) { try { if (v) localStorage.setItem(k, '1'); else localStorage.removeItem(k); } catch {} }
function lsHas(k) { try { return localStorage.getItem(k) === '1'; } catch { return false; } }
function showBack() { const a = $('backEnj'); if (a) a.hidden = !(lsHas(VIA_KEY) || lsHas('portal-via')); }
// يأخذ جلسة إنجاز (إن وُجدت) ويحوّلها إلى جلسة محك مستقلة دون نسخ الرموز (حتى لا يُلغي أحدهما الآخر)
async function adoptFromEnjaz() {
  try {
    const fromParam = /[?&]from=enjaz\b/.test(location.search);
    if (lsHas(OUT_KEY) && !fromParam) return false;
    const raw = localStorage.getItem(ENJAZ_KEY); if (!raw) return false;
    const o = JSON.parse(raw); const at = o && (o.access_token || (o.currentSession && o.currentSession.access_token)); if (!at) return false;
    const r = await fetch(SUPABASE_URL + '/functions/v1/mihak-bridge', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + at }, body: '{}' });
    const j = await r.json(); if (!j || !j.ok || !j.token_hash) return false;
    const { error } = await sb.auth.verifyOtp({ token_hash: j.token_hash, type: 'magiclink' }); if (error) return false;
    lsFlag(VIA_KEY, true); lsFlag(OUT_KEY, false); return true;
  } catch { return false; }
}
// ===== وضع «نعود قريبًا»: يدوي (جدول mihak_status) أو تلقائي عند توقف المفاتيح =====
const MAINT_KEY = 'mihak-maint-until';
function maintOn(min) { try { if (min) localStorage.setItem(MAINT_KEY, String(Date.now() + min * 60000)); } catch {} $('maint').classList.add('on'); }
function maintOff() { try { localStorage.removeItem(MAINT_KEY); } catch {} $('maint').classList.remove('on'); }
async function maintCheck() {
  let auto = false; try { auto = +localStorage.getItem(MAINT_KEY) > Date.now(); } catch {}
  let manual = false;
  try { const { data } = await sb.from('mihak_status').select('maintenance').eq('id', 1).maybeSingle(); manual = !!(data && data.maintenance); } catch {}
  if (manual) {
    try { const { data } = await sb.auth.getSession(); const em = String(data?.session?.user?.email || '').toLowerCase(); if (em === 'ifahadenglish@gmail.com') manual = false; } catch {}
  }
  MAINT_MANUAL = manual;
  if (manual || auto) { $('maint').classList.add('on'); if (!manual) maintProbe(); } else $('maint').classList.remove('on');
}
let MAINT_MANUAL = false, PROBING = false;
// أثناء ظهور الصفحة (توقف المفاتيح) نسأل الدالة كل ٢٠ ثانية؛ فإن عادت المفاتيح اختفت الصفحة فورًا
async function maintProbe() {
  if (PROBING || MAINT_MANUAL || !$('maint').classList.contains('on')) return;
  PROBING = true;
  try { const { data } = await sb.functions.invoke('exam-generate', { body: { section: 'probe' } }); if (data && data.ok) maintOff(); } catch {} finally { PROBING = false; }
}
setInterval(maintProbe, 20000);
$('maintRetry').onclick = async () => { try { localStorage.removeItem(MAINT_KEY); } catch {} $('maint').classList.remove('on'); await maintCheck(); };
maintCheck(); setInterval(maintCheck, 60000);
let UI_READY = false;
async function gate() {
  let { data } = await sb.auth.getSession();
  if (!data?.session && await adoptFromEnjaz()) ({ data } = await sb.auth.getSession());
  showBack();
  if (!data?.session) { $('gate').hidden = true; $('app').hidden = true; $('signOut').hidden = true; $('fbOpen').hidden = true; $('admOpen').hidden = true; authUI(); return; }
  if (!C) { $('gate').textContent = 'تعذّر تحميل المنهج — حدّث الصفحة.'; return; }
  $('auth').hidden = true; $('gate').hidden = true; $('app').hidden = false; $('signOut').hidden = false; $('fbOpen').hidden = false; $('admOpen').hidden = String((data.session.user && data.session.user.email) || '').toLowerCase() !== 'ifahadenglish@gmail.com';
  if (!UI_READY) { UI_READY = true; initUI(); }
}
function aMsg(t, cls) { const el = $('aMsg'); el.textContent = t || ''; el.className = 'amsg' + (cls ? ' ' + cls : ''); }
let AUTH_WIRED = false;
function authUI() {
  $('auth').hidden = false;
  if (AUTH_WIRED) return; AUTH_WIRED = true;
  $('authTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('authTabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); $('loginF').hidden = b.dataset.v !== 'login'; $('signupF').hidden = b.dataset.v !== 'signup'; aMsg(''); });
  document.querySelectorAll('#auth [data-eye]').forEach((b) => b.addEventListener('click', () => { const i = $(b.dataset.eye); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.querySelector('i').className = show ? 'fas fa-eye-slash' : 'fas fa-eye'; }));
  const busy = (id, on, txt) => { const b = $(id); b.disabled = on; if (on) { b.dataset.t = b.textContent; b.textContent = txt; } else if (b.dataset.t) b.textContent = b.dataset.t; };
  $('loginF').addEventListener('submit', async (e) => {
    e.preventDefault(); const id = $('aId').value.trim(); const pw = $('aPw').value;
    if (!id || !pw) { aMsg('أدخل البريد الإلكتروني أو اسم المستخدم وكلمة المرور', 'err'); return; }
    busy('aGo', true, 'جارٍ الدخول…'); aMsg('');
    try {
      if (!id.includes('@')) { // باسم المستخدم: الدخول على الخادم فلا يصل البريد للمتصفح
        const { data, error } = await sb.functions.invoke('login-username', { body: { username: id, password: pw } });
        if (error || !data || !data.ok || !data.session) { aMsg(data && data.code === 'too_many' ? 'محاولات كثيرة. انتظر ربع ساعة ثم حاول مجدداً' : error ? 'تعذّر الاتصال، حاول مجدداً' : 'بيانات الدخول غير صحيحة', 'err'); return; }
        lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { error: se } = await sb.auth.setSession(data.session); if (se) { aMsg('بيانات الدخول غير صحيحة', 'err'); return; }
      } else {
        lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { data, error } = await sb.auth.signInWithPassword({ email: id, password: pw });
        if (error || !data?.session) { aMsg('بيانات الدخول غير صحيحة', 'err'); return; }
      }
      gate();
    } finally { busy('aGo', false); }
  });
  $('signupF').addEventListener('submit', async (e) => {
    e.preventDefault(); const email = $('sEmail').value.trim(); const username = $('sUser').value.trim(); const pw = $('sPw').value;
    if (!email || !username || !pw) { aMsg('عبّئ جميع الحقول', 'err'); return; }
    if (pw.length < 6) { aMsg('كلمة المرور يجب ألا تقل عن ٦ أحرف', 'err'); return; }
    busy('sGo', true, 'جارٍ إنشاء الحساب…'); aMsg('');
    try {
      lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { username } } });
      if (error) { aMsg(/already|exists|registered/i.test(error.message) ? 'هذا البريد الإلكتروني مسجّل بالفعل — سجّل الدخول' : /username/i.test(error.message) ? 'اسم المستخدم مستخدم بالفعل، اختر اسماً آخر' : 'تعذّر إنشاء الحساب', 'err'); return; }
      if (data?.session) { gate(); return; }
      aMsg('تم إنشاء الحساب. إن وصلك بريد تأكيد فافتح الرابط ثم سجّل الدخول.', 'ok');
      $('authTabs').querySelector('[data-v=login]').click(); $('aId').value = email;
    } finally { busy('sGo', false); }
  });
  const rShow = (on) => { $('resetF').hidden = !on; $('authTabs').hidden = on; $('loginF').hidden = on; $('signupF').hidden = true; aMsg(''); if (on) $('rId').value = $('aId').value.trim(); else $('authTabs').querySelector('[data-v=login]').click(); };
  $('aForgot').addEventListener('click', () => rShow(true));
  $('rBack').addEventListener('click', () => rShow(false));
  $('resetF').addEventListener('submit', async (e) => {
    e.preventDefault(); const ident = $('rId').value.trim(); const code = $('rCode').value.replace(/\D/g, ''); const pw = $('rPw').value;
    if (!ident || code.length !== 6) { aMsg('أدخل البريد أو اسم المستخدم والرمز المكوّن من ٦ أرقام', 'err'); return; }
    if (pw.length < 6) { aMsg('كلمة المرور يجب ألا تقل عن ٦ أحرف', 'err'); return; }
    busy('rGo', true, 'جارٍ التعيين…'); aMsg('');
    try {
      const { data, error } = await sb.functions.invoke('mihak-reset', { body: { action: 'redeem', ident, code, password: pw } });
      if (error || !data) { aMsg('تعذّر الاتصال، حاول مجدداً', 'err'); return; }
      if (!data.ok) { aMsg(data.code === 'weak' ? 'كلمة المرور يجب ألا تقل عن ٦ أحرف' : data.code === 'error' ? 'تعذّر التعيين، حاول مجدداً' : 'الرمز غير صحيح أو منتهي. اطلب رمزاً جديداً من المدير', 'err'); return; }
      aMsg('تم تعيين كلمة المرور. سجّل الدخول بها الآن.', 'ok');
      $('rCode').value = ''; $('rPw').value = ''; const id = ident; rShow(false); $('aId').value = id; $('aPw').value = ''; aMsg('تم تعيين كلمة المرور. سجّل الدخول بها الآن.', 'ok');
    } finally { busy('rGo', false); }
  });
  $('aGoogle').addEventListener('click', async () => {
    aMsg('');
    lsFlag(VIA_KEY, false); lsFlag(OUT_KEY, false); const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0].split('?')[0], queryParams: { prompt: 'select_account' } } });
    if (error) aMsg('تعذّر بدء الدخول عبر Google', 'err');
  });
}
sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' && $('app').hidden) gate(); if (ev === 'SIGNED_OUT') { $('app').hidden = true; $('signOut').hidden = true; $('fbOpen').hidden = true; $('admOpen').hidden = true; authUI(); } });
document.addEventListener('click', async (e) => { if (e.target.closest('#signOut')) { lsFlag(OUT_KEY, true); lsFlag(VIA_KEY, false); try { localStorage.removeItem(DRAFT_KEY); } catch {} await sb.auth.signOut({ scope: 'local' }); } });

// ===== رأيك: تقييم المستخدم لمحك =====
const FB_STARS = ['ease_of_use', 'question_quality', 'spec_alignment', 'layout_print', 'answer_key', 'speed'];
function fbReset() {
  document.querySelectorAll('#fbModal .fbs').forEach((c) => { c.dataset.v = '0'; c.querySelectorAll('i').forEach((i) => i.classList.remove('on')); });
  document.querySelectorAll('#fbModal .fbch').forEach((c) => { c.dataset.v = ''; c.querySelectorAll('button').forEach((b) => b.classList.remove('on')); });
  ['fbLiked', 'fbImp', 'fbIssue'].forEach((id) => { $(id).value = ''; });
  $('fbMsg').textContent = ''; $('fbSend').disabled = false; $('fbForm').hidden = false; $('fbDone').hidden = true;
}
(function fbInit() {
  document.querySelectorAll('#fbModal .fbs').forEach((c) => { c.dataset.v = '0'; for (let n = 1; n <= 5; n++) { const i = document.createElement('i'); i.className = 'fas fa-star'; i.dataset.n = n; c.appendChild(i); } });
  $('fbModal').addEventListener('click', (e) => {
    const st = e.target.closest('.fbs i'); if (st) { const c = st.parentElement; c.dataset.v = st.dataset.n; c.querySelectorAll('i').forEach((i) => i.classList.toggle('on', +i.dataset.n <= +st.dataset.n)); return; }
    const ch = e.target.closest('.fbch button'); if (ch) { const g = ch.parentElement; g.dataset.v = ch.dataset.v; g.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === ch)); return; }
    if (e.target === $('fbModal')) $('fbModal').hidden = true;
  });
  $('fbClose').onclick = $('fbDoneClose').onclick = () => { $('fbModal').hidden = true; };
  $('fbOpen').onclick = () => { fbReset(); $('fbModal').hidden = false; };
  $('admOpen').onclick = () => {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div class="card" style="max-width:380px;width:100%;background:#fff;padding:18px;border-radius:14px;direction:rtl"><b style="font-size:17px">لوحة المالك</b><div style="font-size:14px;margin-top:8px"><b>رمز استعادة كلمة المرور</b></div><small class="muted" style="display:block;margin:6px 0 10px;line-height:1.7">اكتب بريد المعلم أو اسم مستخدمه، وأعطه الرمز بعد توليده. الرمز صالح ١٥ دقيقة ولمرة واحدة.</small><input id="admId" type="text" dir="auto" placeholder="بريد المعلم أو اسم المستخدم" style="width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;font:inherit"><div id="admOut" style="text-align:center;font-size:30px;font-weight:800;letter-spacing:6px;direction:ltr;margin:12px 0;min-height:38px"></div><div style="display:flex;gap:8px"><button class="btn" type="button" id="admGo" style="flex:1">ولّد رمزاً</button><button class="btn sec" type="button" id="admX">إغلاق</button></div><div id="admDs" style="margin-top:14px;padding-top:12px;border-top:1px dashed #ccc;font-size:14px;line-height:1.9"><b>استعمال مفتاح DeepSeek (احتياطي)</b><div id="admDsB" class="muted">جارٍ التحميل…</div></div></div>';
    document.body.appendChild(ov); const q = (i) => ov.querySelector(i);
    (async() => {
      const box = ov.querySelector('#admDsB');
      try {
        const { data, error } = await sb.functions.invoke('exam-generate', { body: { section: 'ds_stats' } });
        if (error || !data || !data.ok) { box.textContent = 'تعذّر جلب الإحصاء'; return; }
        const n = (x) => Number(x || 0).toLocaleString('ar-EG');
        box.innerHTML = (data.configured ? '' : '<span style="color:#a33">المفتاح غير مضاف بعد (DEEPSEEK_API_KEY)</span><br>') +
          'اليوم: <b>' + n(data.today) + '</b> · آخر ٧ أيام: <b>' + n(data.week) + '</b> · الإجمالي: <b>' + n(data.total) + '</b><br>' +
          'طلبات فاشلة: <b>' + n(data.failed) + '</b> · رموز الدخل/الخرج: <b>' + n(data.prompt_tokens) + ' / ' + n(data.output_tokens) + '</b><br>' +
          'الكلفة التقديرية: <b dir="ltr">$' + (data.est_usd || 0) + '</b>' + (data.last ? '<br>آخر استعمال: <b>' + new Date(data.last).toLocaleString('ar-SA') + '</b>' : '');
      } catch (e) { box.textContent = 'تعذّر جلب الإحصاء'; }
    })();
    q('#admX').onclick = () => ov.remove();
    q('#admGo').onclick = async () => {
      const ident = q('#admId').value.trim(); if (!ident) return; q('#admGo').disabled = true; q('#admOut').textContent = '…';
      try {
        const { data, error } = await sb.functions.invoke('mihak-reset', { body: { action: 'issue', ident } });
        q('#admOut').style.fontSize = '30px';
        if (error || !data) q('#admOut').textContent = 'تعذّر الاتصال';
        else if (data.ok) q('#admOut').textContent = data.code;
        else { q('#admOut').style.fontSize = '15px'; q('#admOut').style.letterSpacing = '0'; q('#admOut').textContent = data.code === 'not_found' ? 'لا يوجد حساب بهذا البريد أو الاسم' : 'غير مصرّح'; }
      } finally { q('#admGo').disabled = false; }
    };
  };
  $('fbSend').onclick = async () => {
    const row = {};
    for (const f of FB_STARS) { const v = +(document.querySelector(`#fbModal .fbs[data-f="${f}"]`).dataset.v || 0); if (!v) { $('fbMsg').textContent = 'قيّم كل الأسئلة بالنجوم قبل الإرسال'; return; } row[f] = v; }
    for (const f of ['editing_needed', 'reuse_intent']) { const v = document.querySelector(`#fbModal .fbch[data-f="${f}"]`).dataset.v; if (!v) { $('fbMsg').textContent = 'اختر إجابة لكل سؤال قبل الإرسال'; return; } row[f] = v; }
    row.liked_most = $('fbLiked').value.trim().slice(0, 1500) || null; row.improvement_suggestion = $('fbImp').value.trim().slice(0, 1500) || null; row.technical_issue = $('fbIssue').value.trim().slice(0, 1500) || null;
    const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user;
    if (!u) { $('fbMsg').textContent = 'انتهت الجلسة، سجّل الدخول من جديد'; return; }
    // المادة والصف والقالب من الاختبار الحالي أو من آخر إعدادات المعلم
    const m = (EXAM && EXAM.meta) || {}; const pr = prefs();
    row.subject = EXAM ? (EXAM.subj || pr.subject || null) : (pr.subject || null);
    row.grade = m.sgrade || m.agrade || m.mgrade || m.grade || null; row.template = m.stmpl || m.mtmpl || m.tmpl || null;
    row.user_id = u.id; row.user_email = u.email || null;
    $('fbSend').disabled = true; $('fbMsg').textContent = '';
    const { error } = await sb.from('mihak_feedback').insert(row);
    if (error) { $('fbSend').disabled = false; $('fbMsg').textContent = 'تعذّر الإرسال، تحقق من الاتصال وحاول مجدداً'; return; }
    $('fbForm').hidden = true; $('fbDone').hidden = false;
  };
})();

// ===================== التنويع والالتزام بالمنهج =====================
const HIST_KEY = 'enjaz_exam_hist_v1';
const LEVELS = [['veasy', 'سهل جداً'], ['easy', 'سهل'], ['medium', 'متوسط'], ['mhard', 'متوسط الصعوبة'], ['hard', 'صعب'], ['vhard', 'صعب جداً']];
const LEVEL_NAME = Object.fromEntries(LEVELS);
const NAMES_M = ['Fahad', 'Saad', 'Omar', 'Khalid', 'Faisal', 'Turki', 'Nawaf', 'Yousef', 'Majed', 'Hamad', 'Sultan', 'Bader', 'Ziyad', 'Rayan', 'Abdullah', 'Nasser', 'Salem', 'Mishal'];
const NAMES_F = ['Noura', 'Sara', 'Reem', 'Lama', 'Hessa', 'Maha', 'Dana', 'Jood', 'Layan', 'Ruba', 'Shahad', 'Amal', 'Huda', 'Lulwa', 'Wafa', 'Joud'];
const SCENES = ['a school trip', 'a family visit on the weekend', 'a desert camp', 'a shopping mall', 'the school canteen', 'a football match', 'a hospital or clinic', 'a trip to AlUla', 'a visit to Riyadh', 'a beach in Jeddah', 'the National Day', 'Eid holiday', 'a science fair', 'a library', 'a farm in Qassim', 'an airport', 'a museum', 'a birthday of a younger brother', 'a cooking competition', 'a park in Abha', 'a sports club', 'a camping trip', 'the classroom', 'a book fair', 'a train trip', 'grandparents\' house'];
const GENRES = ['a short story', 'an email to a friend', 'a diary entry', 'a short magazine article', 'a blog post', 'a short dialogue turned into a narrative', 'a school newsletter article', 'a personal profile', 'a short report', 'a letter'];
const READ_WORDS = { veasy: 70, easy: 90, medium: 120, mhard: 140, hard: 160, vhard: 180 };
const pick = (a, n) => shuffle(a).slice(0, n);
function histAll() { const h = lsGet(HIST_KEY); return Array.isArray(h) ? h : []; }
function histFor(grade) { return histAll().filter((h) => h.grade === grade); }
// يُحفظ ملخص كل اختبار مولَّد (في هذا الجهاز فقط) حتى تكون الاختبارات التالية مختلفة عنه
function histPush(f) {
  if (!f || isMathF(f)) return;
  const m = f.meta;
  const e = {
    grade: m.grade, t: Date.now(),
    grammar: (f.grammar || []).map((x) => x.stem || x.sentence).filter(Boolean).slice(0, 18),
    vocab: (f.vocab || []).map((x) => x.stem || x.meaning || '').filter(Boolean).slice(0, 12),
    words: [...(f.vocab || []).map((x) => x.word || x.target), ...(f.spelling || []).map((x) => x.word || x.target)].filter(Boolean).map((x) => String(x).toLowerCase()),
    spelling: (f.spelling || []).map((x) => x.sentence).filter(Boolean).slice(0, 10),
    reading: f.reading ? [f.reading.title] : [], composition: f.composition ? [f.composition.title] : [],
    ru: f.reading ? f.reading.unit : 0, cu: f.composition ? f.composition.unit : 0,
  };
  lsSet(HIST_KEY, [e, ...histAll()].slice(0, 8));
}
function recentFor(section, grade) {
  const out = []; for (const h of histFor(grade).slice(0, 4)) out.push(...(h[section] || []));
  return out.slice(0, 30);
}
const recentWords = (grade) => new Set(histFor(grade).slice(0, 3).flatMap((h) => h.words || []));
// سياق إضافي لكل طلب: التنويع، والمستوى، وقائمة القواعد المسموحة، ومخزون كلمات المنهج
function extraCtx(section, p) {
  const units = C[p.grade].units.filter((u) => (p.units || []).includes(u.u));
  const x = { level: p.diff, names: [...pick(NAMES_M, 3), ...pick(NAMES_F, 3)], scenes: pick(SCENES, 4) };
  if (section !== 'grammar_review') x.recent = recentFor(section, p.grade);
  if (section === 'grammar' || section === 'grammar_review') x.allowed = units.flatMap((u) => u.grammar.map((g) => `U${u.u}: ${g}`)).join('; ');
  if (section === 'vocab') x.pool = shuffle(units.flatMap((u) => u.vocab)).join(', ');
  if (section === 'reading') x.genre = pick(GENRES, 1)[0];
  return x;
}
// ===== فحص المفردات: كل الخيارات من كلمات المنهج فقط =====
const STOPW = new Set('a an the to of in on at for with and or my your his her its our their is are am be was were do does did not no this that these those some any very it he she we they i you me him us them'.split(' '));
let VOCAB_SET = null; let VOCAB_FOR = '';
function vocabSet(grade) {
  if (VOCAB_SET && VOCAB_FOR === grade) return VOCAB_SET;
  const order = ['sg1', 'sg2', 'sg3']; const s = new Set();
  for (const g of (order.includes(grade) ? order.slice(0, order.indexOf(grade) + 1) : [grade])) for (const u of C[g].units) for (const w of u.vocab) {
    const l = w.toLowerCase().replace(/[^a-z' -]/g, '').trim(); if (!l) continue; s.add(l); l.split(/[\s-]+/).forEach((t) => t.length > 1 && s.add(t));
  }
  VOCAB_SET = s; VOCAB_FOR = grade; return s;
}
function wordOK(w, S) {
  w = w.toLowerCase().replace(/[^a-z' -]/g, '').trim(); if (!w || STOPW.has(w) || S.has(w)) return true;
  const v = [w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ied$/, 'y'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/([a-z])\1(ed|ing)$/, '$1'), w.replace(/er$/, ''), w.replace(/est$/, ''), w.replace(/ly$/, '')];
  return v.some((x) => x && S.has(x));
}
function phraseOK(o, S) { const l = String(o || '').toLowerCase().replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ').trim(); return !l || S.has(l) || l.split(/[\s-]+/).every((t) => wordOK(t, S)); }
function vocabBad(it, grade) {
  if (!it || (it.kind !== 'mcq' && it.kind !== 'odd')) return [];
  const S = vocabSet(grade); return (it.options || []).filter((o) => o && !phraseOK(o, S));
}
// ===== المراجعة الثانية للقواعد =====
function reviewText(it) {
  if (it.kind === 'do') return `[target: ${it.target}] (do as shown) instruction: ${it.instruction} — sentence: ${it.sentence} — given answer: ${it.answer}`;
  return `[target: ${it.target}] (multiple choice) ${it.stem} — options: ${(it.options || []).join(' | ')} — marked answer: ${(it.options || [])[it.ans] || ''}`;
}
// حروف الجر ومفردات المكان: إذا كانت كل الخيارات منها والجملة قصيرة بلا قرينة فأكثر من خيار قد يصح (مثل: The cat is ___ the bed)
const PREP_PL = new Set(['in', 'on', 'under', 'near', 'next to', 'behind', 'between', 'across from', 'far from', 'in front of', 'beside', 'above', 'below', 'over', 'at', 'opposite', 'around', 'inside', 'outside', 'by', 'across', 'along', 'among', 'close to', 'on the corner of', 'at the corner of', 'next', 'far']);
function ambigPrep(it) {
  if (!it || it.kind !== 'mcq' || !Array.isArray(it.options) || it.options.length < 3) return false;
  if (!it.options.every((o) => PREP_PL.has(String(o || '').toLowerCase().trim()))) return false;
  const st = String(it.stem || '').replace(/_+/g, ' ');
  const ol = it.options.map((o) => String(o || '').toLowerCase().trim());
  // «مخفي/hidden» لا يحسم: in وbehind وunder كلها تصلح (القطة في السرير أو خلفه أو تحته)
  if (/\b(hidden|hiding|hides?|can'?t see|cannot see|not see)\b/i.test(st) && ol.filter((o) => ['in', 'inside', 'behind', 'under', 'below', 'beside', 'next to'].includes(o)).length >= 2) return true;
  return st.trim().split(/\s+/).length < 10 && !/[,;]|\b(so|because|but|when|while|which|who|where|can't|cannot|than)\b/i.test(st);
}
// إعادة توليد ما بقي غامضاً (حروف جر مكانية) حتى مرتين إضافيتين قبل التعليم بـ ⚠
async function regenAmbig(list, p, section) {
  for (let r = 0; r < 2; r++) {
    const bad = list.map((it, i) => (ambigPrep(list[i]) ? i : -1)).filter((i) => i >= 0);
    if (!bad.length) break;
    const specs = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
    try { const res = await callSection(section, specs, {}, p); bad.forEach((i, j) => { const f = section === 'vocab' ? normVocab((res.items || [])[j], specs[j]) : normGrammar((res.items || [])[j], specs[j]); if (f && !f.warn) list[i] = f; }); } catch { break; }
  }
  return list;
}
async function grammarReview(items, p, mode) {
  try {
    const specs = items.map(({ kind, unit, unitTitle, target }) => ({ kind, unit, unitTitle, target, words: [] }));
    const r = await callSection('grammar_review', specs, { review: items.map(reviewText), ...(mode ? { mode } : {}) }, p);
    return items.map((it, i) => { const x = (r.items || [])[i]; return !(x && x.ok === false) && !ambigPrep(it); });
  } catch { return items.map(() => true); } // تعذّر الفحص: لا نُسقط الأسئلة
}
// بعد توليد القواعد: مراجعة ثانية، وإعادة توليد ما يخرج عن المنهج مرة واحدة، وما بقي يُعلَّم للمراجعة
async function checkGrammar(list, p, onReview) {
  const idx = list.map((it, i) => (it.warn ? -1 : i)).filter((i) => i >= 0);
  if (!idx.length) return list;
  onReview && onReview();
  const ok = await grammarReview(idx.map((i) => list[i]), p);
  const bad = idx.filter((_, j) => !ok[j]);
  if (!bad.length) return list;
  const specs = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
  try {
    const r = await callSection('grammar', specs, {}, p);
    const fresh = specs.map((s, j) => normGrammar((r.items || [])[j], s));
    const ok2 = await grammarReview(fresh, p);
    bad.forEach((i, j) => { list[i] = fresh[j]; if (!ok2[j]) { list[i].warn = true; list[i].why = ambigPrep(list[i]) ? 'تحقّق: قد يصحّ أكثر من خيار (حروف جر مكانية)' : 'تحقّق: قد يختبر قاعدة من خارج المنهج'; } });
  } catch { bad.forEach((i) => { list[i].warn = true; list[i].why = 'تحقّق: قد يختبر قاعدة من خارج المنهج'; }); }
  await regenAmbig(list, p, 'grammar');
  list.forEach((it) => { if (ambigPrep(it)) { it.warn = true; it.why = 'تحقّق: قد يصحّ أكثر من خيار (حروف جر مكانية)'; } });
  return list;
}
// بعد توليد المفردات: أي خيار من خارج كلمات المنهج يُعاد توليد فقرته مرة، وما بقي يُعلَّم
async function checkVocab(list, p) {
  const mi = list.map((it, i) => (it && it.kind === 'mcq' && !it.warn ? i : -1)).filter((i) => i >= 0);
  const amb = new Set(mi.filter((i) => ambigPrep(list[i])));
  if (mi.length) { const ok = await grammarReview(mi.map((i) => list[i]), p, 'vocab'); mi.forEach((i, j) => { if (!ok[j]) amb.add(i); }); }
  const bad = list.map((it, i) => (vocabBad(it, p.grade).length || amb.has(i) ? i : -1)).filter((i) => i >= 0);
  if (!bad.length) return list;
  const specs = bad.map((i) => { const o = list[i]; return { kind: o.kind, unit: o.unit, unitTitle: o.unitTitle, target: o.target, words: o.words }; });
  try {
    const r = await callSection('vocab', specs, {}, p);
    bad.forEach((i, j) => { list[i] = normVocab((r.items || [])[j], specs[j]); });
  } catch { /* نُبقي الأصل ونعلّمه */ }
  await regenAmbig(list, p, 'vocab');
  bad.forEach((i) => { const w = vocabBad(list[i], p.grade); if (w.length) { list[i].warn = true; list[i].why = 'كلمات من خارج المنهج: ' + w.join('، '); } else if (ambigPrep(list[i])) { list[i].warn = true; list[i].why = 'تحقّق: قد يصحّ أكثر من خيار (حروف جر مكانية)'; } });
  return list;
}

// ===================== شاشة التوليد التفاعلية =====================
const SECS = ['composition', 'reading', 'grammar', 'vocab', 'spelling'];
const SEC_META = {
  composition: ['التعبير', 'Composition · 8 درجات', 'fa-pen-nib'],
  reading: ['القراءة', 'Reading · 9 درجات', 'fa-book-open'],
  grammar: ['القواعد', 'Grammar · 9 درجات', 'fa-spell-check'],
  vocab: ['المفردات', 'Vocabulary · 9 درجات', 'fa-language'],
  spelling: ['الإملاء', 'Spelling · 5 درجات', 'fa-keyboard'],
  pread: ['الأسئلة العامة والقراءة', 'General Questions + Reading · 14 درجة', 'fa-book-open'],
  pcomp: ['التعبير الموجّه', 'Guided Composition · 7 درجات', 'fa-pen-nib'],
  pgram: ['القواعد', 'Grammar · 7 درجات', 'fa-spell-check'],
  pvoc: ['المفردات', 'Vocabulary · 7 درجات', 'fa-language'],
  pspell: ['الإملاء', 'Orthography · 5 درجات', 'fa-keyboard'],
  wsq: ['أسئلة المهارات', 'Worksheet · تُولَّد بالذكاء الاصطناعي', 'fa-wand-magic-sparkles'],
  wsb: ['ترتيب ورقة العمل', 'الصور وجدول التقييم لكل مهارة', 'fa-table-list'],
};
// الاختبارات: A الدور الأول (أساسي) · B البديل للدور الأول · C الدور الثاني · D البديل للدور الثاني
const FORM_LABEL = { A: 'اختبار الدور الأول', B: 'الاختبار البديل للدور الأول', C: 'اختبار الدور الثاني', D: 'الاختبار البديل للدور الثاني' };
const FORM_SHORT = { A: 'الدور الأول', B: 'بديل الدور الأول', C: 'الدور الثاني', D: 'بديل الدور الثاني' };
const FORM_EN = { A: 'First Round', B: 'First Round – Alternative', C: 'Second Round', D: 'Second Round – Alternative' };
const FORM_FILE = { A: 'Round1', B: 'Round1_Alt', C: 'Round2', D: 'Round2_Alt' };
const fLetter = (f) => (f && f.meta && f.meta.form) || 'A';
const roundAr = (m) => (/[CD]/.test((m && m.form) || 'A') ? 'الدور الثاني' : 'الدور الأول');
// ----- الاختبار الفتري: ٢٠ درجة، يُحدّد المعلم وحداته (الافتراضي: نصف الوحدات الأول للفتري الأول والثاني للفتري الثاني) -----
const isWSG = (g) => g === 'wc1' || g === 'wc2';
// أول وثاني ابتدائي (إنجليزي): «اختبار قصير» له خياران: اختبار أو ورقة عمل
const wsgOf = (m) => !!m && m.subject === 'en' && isWSG(m.grade);
// ورقة عمل لدرس/وحدة (الإنجليزي للمتوسط): منفصلة تماماً عن مسار الاختبارات؛ تُبنى عند التوليد فقط على قالب الاختبار الفتري بلا قراءة ولا تعبير
const lwOf = (m) => !!m && m.subject === 'en' && /^sg/.test(m.grade || '') && m.lw === 'w';
const wkOf = (m) => wsgOf(m) && (m.period === '1' || m.period === '2') && m.wk === 'w';
// علوم + فتري: مفتاح «إضافة صور» الواحد يتحكم برسم «اكتب البيانات» وصور أسئلة الاختيار معاً
const scPerOn = () => document.querySelector('#subj .on')?.dataset.v === 'sc' && !!(document.querySelector('#ptype .on')?.dataset.v || '') && !!document.getElementById('perPics');
const perOf = (m) => (m && (m.period === '1' || m.period === '2') ? m.period : '');
const arPrimNo10 = (m) => !!m && m.subject === 'ar' && /^p/.test(m.agrade || ''); // العربي للصفوف الأولية: قوالب ثابتة، فالفتري ٢٠ فقط
const perTot = (m) => (perOf(m) ? (lwOf(m) && m.ep ? Math.max(1, (+m.ep.g || 0) + (+m.ep.v || 0) + (+m.ep.s || 0)) : m && +m.ptot === 10 && !arPrimNo10(m) ? 10 : 20) : 40);
const perHalf = (m) => (perOf(m) && m && !lwOf(m) && perTot(m) === 10 ? (m.phalf === 'm' ? 'm' : 'q') : ''); // فتري ١٠ درجات: q = أسئلة أقل · m = نصف درجة لكل فقرة
const perK = (m) => (perOf(m) ? perOf(m) + (perHalf(m) === 'q' ? 'q' : perHalf(m) === 'm' ? 'm' : '') : ''); // فتري + لاحقة ١٠ درجات
const perKUI = () => { const v = document.querySelector('#ptype .on')?.dataset.v || ''; if (!v) return ''; const t = document.querySelector('#ptot .on')?.dataset.v === '10'; return v + (t ? (document.querySelector('#phalf .on')?.dataset.v === 'm' ? 'm' : 'q') : ''); };
const perSfx = (per) => (/q$/.test(per) ? '10' : /m$/.test(per) ? '10m' : '');
const fmtMk = (n) => (Number.isInteger(n) ? String(n) : String(n).replace('.', '٫'));
// الإنجليزي الفتري: درجات الأقسام الأربعة (قراءة · قواعد · مفردات · إملاء) وعدد فقرات كل قسم
const EPD = (h, g) => (g === 'wc1' || g === 'wc2' ? (h === 'q' ? { rm: 0, rt: 0, g: 3, v: 4, s: 3, wr: 1, wg: 1, wv: 1, ws: 1 } : h === 'm' ? { rm: 0, rt: 0, g: 6, v: 8, s: 6, wr: 0.5, wg: 0.5, wv: 0.5, ws: 0.5 } : { rm: 0, rt: 0, g: 6, v: 8, s: 6, wr: 1, wg: 1, wv: 1, ws: 1 }) : h === 'q' ? { rm: 2, rt: 1, g: 2, v: 3, s: 2, wr: 1, wg: 1, wv: 1, ws: 1 } : h === 'm' ? { rm: 3, rt: 2, g: 5, v: 5, s: 5, wr: 0.5, wg: 0.5, wv: 0.5, ws: 0.5 } : { rm: 3, rt: 2, g: 5, v: 5, s: 5, wr: 1, wg: 1, wv: 1, ws: 1 });
// الإنجليزي الفتري: عدد فقرات كل قسم ودرجة الفقرة (يعدّلها المعلم) → درجات الأقسام الأربعة (قراءة · قواعد · مفردات · إملاء)؛ القسم الذي عدده صفر يُحذف
const enPer = (m) => { const e = { ...EPD(perHalf(m), m && m.grade), ...((m && m.ep) || {}) }; const rm = Math.max(0, +e.rm || 0); const rt = rm ? Math.max(0, +e.rt || 0) : 0; const g = Math.max(0, +e.g || 0); const v = Math.max(0, +e.v || 0); const s0 = Math.max(0, +e.s || 0);
  const w = (x) => ([0.5, 1, 2].includes(+x) ? +x : 1); const mk = [(rm + rt) * w(e.wr), g * w(e.wg), v * w(e.wv), s0 * w(e.ws)];
  return { mk, mcq: rm, tf: rt, g, v, s: s0, pres: [rm > 0, g > 0, v > 0, s0 > 0], e: { rm, rt, g, v, s: s0, wr: w(e.wr), wg: w(e.wg), wv: w(e.wv), ws: w(e.ws) } }; };
const enPerSum = (m) => enPer(m).mk.reduce((a, x) => a + x, 0);
const EN_PK = (m) => enPer(m).mk.filter((x, i) => enPer(m).pres[i]).map(String);
const EPS = {}; const epGr = () => { const e = document.getElementById('grade'); return e ? e.value : ''; }; const epK = () => perKUI() + (epGr() === 'wc1' || epGr() === 'wc2' ? 'w' : '');
const EPcur = () => { const k = epK(); const h = k.replace(/^\d/, '').replace('w', ''); return (EPS[k] = EPS[k] || { ...EPD(h === 'q' ? 'q' : h === 'm' ? 'm' : '', epGr()) }); };
const perName = (m) => (perOf(m) === '2' ? 'الفترة الثانية' : 'الفترة الأولى');
const lwUnits = (m) => { const us = (m.units || []).slice().sort((a, b) => a - b); return us.length ? ' – Unit' + (us.length > 1 ? 's ' : ' ') + us.join(', ') : ''; };
const perEn = (m) => (lwOf(m) ? 'Worksheet' + lwUnits(m) : perOf(m) === '2' ? 'Second Period Exam' : 'First Period Exam');
const perTimeAr = (m) => (hasAr(m.time) && !/^\s*(ساعتان|ساعة ونصف)/.test(m.time) ? m.time : 'ساعة واحدة');
// يحدد نصف الوحدات (حسب الحصص إن وُجدت) في قائمة مربعات الاختيار
function perApply(boxId, w) {
  const per = perOf(prefs()); const all = [...document.querySelectorAll(`#${boxId} input`)]; if (!per || all.length < 2) return;
  const ws = all.map((_, i) => Math.max(0.0001, +(w && w[i]) || 1)); const tot = ws.reduce((a, x) => a + x, 0); let acc = 0; const half = [];
  ws.forEach((x) => { half.push(acc + x / 2 <= tot / 2); acc += x; });
  if (!half.some(Boolean)) half[0] = true; if (half.every(Boolean)) half[half.length - 1] = false;
  all.forEach((x, i) => { x.checked = per === '1' ? half[i] : !half[i]; });
}
function perStuHTML(m) {
  const prim = /^[pg]/.test(String(m.sgrade || m.mgrade || m.agrade || m.grade || ''));
  return `<table class="mh mn pn"><tr><td style="width:15%;white-space:nowrap">اسم الطالب :</td><td style="width:33%"></td>${prim ? '<td style="width:9%;white-space:nowrap">الفصل :</td><td style="width:9%"></td>' : '<td style="width:15%;white-space:nowrap">رقم الجلوس :</td><td style="width:9%"></td>'}<td class="pgc" style="width:19%;white-space:nowrap">الدرجة &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; من ${ARD(perTot(m))}</td></tr></table>`;
}
function perUI() {
  { // أول وثاني ابتدائي: الفتري يصير «اختبار قصير» (بلا فتري ثاني) وله خيار اختبار/ورقة عمل
    const pf0 = prefs(); const wsg = wsgOf(pf0); const b1 = document.querySelector('#ptype [data-v="1"]'); const b2 = document.querySelector('#ptype [data-v="2"]');
    if (b1) b1.textContent = wsg ? 'اختبار قصير' : 'فتري أول'; if (b2) b2.hidden = wsg;
    if (wsg && pf0.period === '2') { document.querySelectorAll('#ptype button').forEach((x) => x.classList.toggle('on', x.dataset.v === '1')); savePrefs(); }
    $('pkindBox').hidden = !(wsg && perOf(prefs()));
    { const pr = perOf(prefs()); const sc = pf0.subject === 'sc'; $('perPicsBox').hidden = !(pr && ((pf0.subject === 'en' && !wsg) || sc));
      ['sdiag', 'spic'].forEach((id) => { const l = $(id) && $(id).closest('label'); if (l) l.style.display = sc && pr ? 'none' : ''; }); }
  }
  { const pl = prefs(); const can = pl.subject === 'en' && /^sg/.test(pl.grade || ''); const on = can && pl.lw === 'w'; $('lwBox').hidden = !can; $('lwOpts').hidden = !on; $('ptypeWrap').hidden = on;
    if (on) { const t = (+pl.lwg || 0) + (+pl.lwv || 0) + (+pl.lws || 0); $('lwTot').textContent = `المجموع: ${ARD(t)} درجة (درجة لكل سؤال).`; }
    if (on) { $('tmplWrap').hidden = true; $('gcountBox').hidden = true; $('cmodeBox').hidden = true; } }
  const per = perOf(prefs()); const h = $('ptypeHint'); if (!h) return;
  { const pf = prefs(); const no10 = arPrimNo10(pf); const wkp = wkOf(pf); $('ptotBox').hidden = !per || no10 || wkp; $('phalfBox').hidden = !(per && perTot(pf) === 10) || wkp; const sj = pf.subject;
    const ex = { en: 'القراءة ٣ · القواعد ٢ · المفردات ٣ · الإملاء ٢', math: 'عدد الفقرات يُقسَّم على النصف وتبقى الدرجات صحيحة', sc: 'عدد الفقرات يُقسَّم على النصف وتبقى الدرجات صحيحة', ar: 'تبقى المهارات وتقل الفقرات' }[sj] || '';
    $('phalfHint').textContent = perHalf(pf) === 'm' ? 'الأسئلة نفسها كاملة، ودرجة كل فقرة نصف درجة (٠٫٥) فيصير المجموع ١٠.' : 'نصف عدد الأسئلة: ' + ex + '.'; }
  { const t = $('time'); const sj = prefs().subject; if (t && sj === 'en') { const v = t.value.trim(); if (per && /^1\.5 hours/i.test(v)) t.value = '45 minutes'; else if (!per && v === '45 minutes') t.value = '1.5 hours'; savePrefs(); const w = $('tmplWrap'); if (w) w.hidden = !!per; if (per) { $('gcountBox').hidden = true; $('cmodeBox').hidden = true; } else tmplUI(); } }
  { const t = $('time'); const sj = prefs().subject; if (t && sj !== 'en') { const v = t.value.trim(); if (per && /^(ساعتان|1\.5 hours)/.test(v)) t.value = 'ساعة واحدة'; else if (!per && v === 'ساعة واحدة') t.value = sj === 'math' ? 'ساعتان ونصف' : 'ساعتان'; savePrefs(); } }
  h.hidden = !per; h.textContent = per && wkOf(prefs()) ? 'ورقة عمل تركّز على المهارة فقط: أسئلة بسيطة جداً تُولَّد بالذكاء الاصطناعي لكل وحدة مختارة، بلا جدول مواصفات ولا توزيع للمنهج، ولكل مهارة جدول تقييم.' : per ? `الاختبار القصير من ${ARD(perTot(prefs()))} درجة، وحدّدنا لك ${per === '1' ? 'النصف الأول' : 'النصف الثاني'} من الوحدات اقتراحاً فقط — عدّلها حسب ما درّسته فعلاً.` : '';
  const mh = document.querySelector('#mchsWrap .hint'); if (mh) { if (!mh.dataset.o) mh.dataset.o = mh.textContent; mh.textContent = per ? mh.dataset.o.replace('الأربعون', perTot(prefs()) === 10 ? 'العشرة' : 'العشرون') : mh.dataset.o; }
  { const am = $('amodel'); if (am) { am.style.display = per ? 'none' : ''; const l = am.previousElementSibling; if (l && l.classList.contains('lbl2')) l.style.display = per ? 'none' : ''; } }
  { const fc = $('formsCard'); if (fc) { fc.style.display = per ? 'none' : ''; if (per) ['fB', 'fC', 'fD'].forEach((id) => { if ($(id)) $(id).checked = false; }); } }
  const hide = !!per; ['stmpl', 'stfBox'].forEach((id) => { const e = $(id); if (e) { e.style.display = hide ? 'none' : ''; const l = e.previousElementSibling; if (id === 'stmpl' && l && l.classList.contains('lbl2')) l.style.display = hide ? 'none' : ''; } });
}
const isAltM = (m) => /[BD]/.test((m && m.form) || 'A');
const showForm = (m) => FORMS.length > 1 || ((m && m.form) || 'A') !== 'A';
const sortForms = () => FORMS.sort((a, b) => 'ABCD'.indexOf(fLetter(a)) - 'ABCD'.indexOf(fLetter(b)));
const FORM_NAME = ['A', 'B', 'C', 'D'].map((l) => FORM_LABEL[l]);
const SM = (k) => SEC_META[k] || MSEC_META[k];
const GV_TIPS = [
  'تُوزَّع الأسئلة على كل الوحدات المختارة حتى يشمل الاختبار المنهج كاملاً.',
  'بعد الانتهاء يمكنك تعديل أي سؤال بالكتابة عليه مباشرة، أو إعادة توليده وحده.',
  'نموذج الإجابة يُنشأ تلقائياً: الورقة كاملة والإجابات بالأحمر.',
  'صور أسئلة المفردات تُختار تلقائياً من مكتبة الصور المدمجة.',
  'الاختبار البديل يستخدم كلمات ونصوصاً وأسئلة مختلفة تماماً عن الأساسي.',
  'لا ينقسم أي سؤال بين صفحتين في PDF وWord، ويُنقل كاملاً للصفحة التالية.',
];
const WS_TIPS = ['ورقة العمل تركّز على مهارة واحدة أو أكثر في كل وحدة، بأسئلة بسيطة جداً تناسب الصف الأول.', 'لكل مهارة جدول تقييم (غير مجتاز · متمكن · متقدم · متفوق) يعبّئه المعلم.', 'بعد الانتهاء يمكنك حذف مهارة أو إضافتها أو إعادة توليدها.', 'ورقة العمل لا تتقيّد بجدول المواصفات ولا بتوزيع المنهج.'];
const GV = { groups: [], st: [], t0: [], start: 0, timer: null, tick: 0, tipI: 0 };
function genSub(p, units) {
  const us = units.map((u) => u.u);
  return `${C[p.grade].name} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${units.length} وحدات (${us[0]}–${us[us.length - 1]}) · ${p.tmpl === 'per' ? (lwOf(p) ? 'ورقة عمل (' + ARD(perTot(p)) + ' درجة)' : 'اختبار ' + perName(p) + ' (٢٠ درجة)') : p.tmpl === 'auto' ? 'قالب التصحيح الآلي' : p.tmpl === 'pA' ? 'نموذج ١ الابتدائي' : p.tmpl === 'pB' ? 'نموذج ٢ الابتدائي' : p.tmpl === 'pC' ? 'نموذج الثالث والرابع' : p.tmpl === 'pW' ? 'ورقة عمل' : 'قالب الوزارة'}`;
}
function gvOpen(labels, sub, secs) {
  GV.secs = secs || SECS; GV.groups = labels; GV.st = labels.map(() => null); GV.t0 = labels.map(() => 0); GV.start = Date.now(); GV.tick = 0;
  $('gvRun').hidden = false; $('gvDone').hidden = true;
  $('gvTitle').textContent = labels.length > 1 ? 'نُعدّ الاختبارين' : 'نُعدّ ' + (labels[0] ? labels[0] : 'اختبارك');
  $('gvSub').textContent = sub || '';
  $('gvSteps').innerHTML = labels.map((lb, gi) => `<div class="gv-grp">${lb ? `<div class="gv-gt">${lb}</div>` : ''}<div class="gv-list">${GV.secs.map((k, n) => `<div class="gv-r wait" id="gvr-${gi}-${k}"><span class="si">${'١٢٣٤٥'[n]}</span><span class="nm"><b>${SM(k)[0]}</b><small>${SM(k)[1]}</small></span><span class="stt"><svg viewBox="0 0 28 24"><path d="M4 13 C 7 15, 9 17, 11 21 C 15 13, 20 7, 25 3"/></svg></span></div>`).join('')}</div></div>`).join('');
  GV.ws = GV.ws && labels.length === 1 && (secs || []).includes('wsq'); GV.tipI = Math.floor(Math.random() * (GV.ws ? WS_TIPS : GV_TIPS).length); gvTip();
  $('gv').hidden = false; document.body.style.overflow = 'hidden'; navSync();
  clearInterval(GV.timer); GV.timer = setInterval(gvTick, 250); gvTick();
}
function gvProg(gi, st) {
  if (!GV.st[gi]) GV.t0[gi] = Date.now();
  GV.st[gi] = { ...st };
  for (const k of GV.secs) {
    const r = $(`gvr-${gi}-${k}`); if (!r) continue;
    const s = st[k]; const cls = s === 'ok' ? 'ok' : s === 'err' ? 'err' : 'run';
    if (!r.classList.contains(cls)) {
      r.className = 'gv-r ' + cls;
      if (cls === 'err') r.querySelector('small').textContent = 'تعذّر — أعد توليده من التحرير';
    }
    if (s === 'rev') r.querySelector('small').textContent = k === 'review' ? 'يحلّ كل فقرة من جديد ويتحقق من إجابتها…' : 'مراجعة ثانية: مطابقة القواعد للمنهج…';
  }
  gvTick();
}
function gvFrac() {
  let s = 0; let n = 0;
  GV.groups.forEach((_, gi) => {
    const st = GV.st[gi];
    for (const k of GV.secs) {
      n++; if (!st) continue;
      if (st[k] === 'ok' || st[k] === 'err') s += 1; else if (st[k] === 'rev') s += 0.9; else s += 0.9 * (1 - Math.exp(-(Date.now() - GV.t0[gi]) / 13000));
    }
  });
  return n ? Math.min(s / n, 0.99) : 0;
}
function gvTip() { const t = $('gvTip'); t.style.opacity = 0; setTimeout(() => { t.innerHTML = `<i class="fas fa-lightbulb"></i><span>${(GV.ws ? WS_TIPS : GV_TIPS)[GV.tipI % (GV.ws ? WS_TIPS : GV_TIPS).length]}</span>`; t.style.opacity = 1; }, 250); GV.tipI++; }
function gvSetPct(f) {
  const pct = Math.round(f * 100);
  $('gvFill').style.width = pct + '%'; $('gvPct').textContent = pct + '%';
  for (let i = 0; i < 7; i++) { const l = $('wl' + i); if (l) l.style.width = Math.round(Math.max(0, Math.min(1, f * 7 - i)) * 100) + '%'; }
}
function gvTick() {
  gvSetPct(gvFrac());
  const sec = Math.floor((Date.now() - GV.start) / 1000);
  $('gvTime').textContent = sec < 60 ? `${sec} ث` : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} د`;
  let done = 0; let tot = 0; GV.st.forEach((st) => { for (const k of GV.secs) { tot++; if (st && (st[k] === 'ok' || st[k] === 'err')) done++; } });
  if (!GV.st.some(Boolean)) tot = GV.groups.length * GV.secs.length;
  $('gvState').textContent = `اكتمل ${done} من ${tot} أقسام`;
  if (++GV.tick % 22 === 0) gvTip();
}
function examItems(f) {
  if (isArF(f)) return arItems(f).length;
  if (isScF(f)) return scItems(f).length;
  if (isMathF(f)) return f.mcq.length + f.tf.length + f.essay.length + (f.mt || []).length;
  return (f.grammar || []).length + (f.vocab || []).length + (f.spelling || []).length + (f.reading ? f.reading.mcq.length + f.reading.tf.length : 0) + (f.composition ? 1 : 0) + (f.prim ? f.prim.qa.length + f.prim.ps.length + f.prim.pf.length + f.prim.opp.length + (f.prim.text ? f.prim.text.mcq.length : 0) : 0);
}
function gvFinish() {
  const fails = []; GV.st.forEach((st, gi) => { for (const k of GV.secs) if (st && st[k] === 'err') fails.push(SM(k)[0] + (GV.groups.length > 1 ? ` (${GV.groups[gi]})` : '')); });
  clearInterval(GV.timer); gvSetPct(1);
  $('gvState').textContent = 'اكتمل';
  const empty = (f) => !f || (isWSF(f) ? !(f.ws && f.ws.units.some((u) => u.blocks.length)) : isScF(f) ? !scItems(f).some((x) => scText(x)) : isArF(f) ? !arItems(f).some((x) => x.stem || x.s || x.text) : isMathF(f) ? !f.mcq.length && !f.tf.length && !f.essay.length : !f.grammar.length && !f.vocab.length && !f.spelling.length && !f.reading && !f.composition);
  const groupsForms = (GV.letters && GV.letters.length ? GV.letters : [fLetter(EXAM)]).map((l) => FORMS.find((f) => fLetter(f) === l)).filter(Boolean);
  const bad = groupsForms.every(empty);
  setTimeout(() => {
    $('gvRun').hidden = true; const d = $('gvDone'); d.hidden = false; d.classList.toggle('bad', bad);
    logGen(groupsForms[0] || EXAM, groupsForms.length, bad);
    const m = (groupsForms[0] || EXAM).meta;
    if (bad) {
      $('gvDoneT').textContent = GV.ws ? 'تعذّر إعداد ورقة العمل' : 'تعذّر إعداد الاختبار';
      $('gvDoneSub').textContent = 'لم يكتمل الإعداد هذه المرة. قد تكون خدمة الذكاء الاصطناعي مزدحمة أو بلغت حدّ الاستخدام، أو الاتصال ضعيف. انتظر قليلاً ثم حاول مرة أخرى.';
      $('gvWarn').hidden = true;
      $('gvEdit').innerHTML = '<i class="fas fa-arrow-right"></i> العودة للإعداد';
    } else {
      $('gvEdit').innerHTML = '<i class="fas fa-pen-to-square"></i> مراجعة وتحرير';
      $('gvDoneT').textContent = isWSF(groupsForms[0]) ? 'ورقة العمل جاهزة' : groupsForms.length > 2 ? `الاختبارات جاهزة (${groupsForms.length})` : groupsForms.length > 1 ? 'الاختباران جاهزان' : GV.groups[0] ? GV.groups[0] + ' جاهز' : 'اختبارك جاهز';
      const f0 = groupsForms[0]; const mth = isMathF(f0); const arf = isArF(f0); const scf = isScF(f0);
      const units = scf ? scSpecOf(m).chapters.filter((c) => m.chs.includes(c.n)) : arf ? Object.keys((aspecOf(m) || { comps: {} }).comps) : mth ? MATH_SPECS[mspecKey(m)].chapters.filter((c) => m.chs.includes(c.n)) : C[m.grade].units.filter((u) => m.units.includes(u.u));
      $('gvDoneSub').textContent = (groupsForms.length > 1 ? groupsForms.map((f) => FORM_SHORT[fLetter(f)]).join(' + ') + ' · ' : '') + (scf ? scSub(m, units) : arf ? arSub(m) : mth ? mathSub(m, units) : genSub(m, units));
      const nWarn = mth ? groupsForms.reduce((a, f) => a + (isScF(f) ? scItems(f) : isArF(f) ? arItems(f) : [...f.mcq, ...f.tf, ...f.essay, ...(f.mt || [])]).filter((x) => x.warn).length, 0) : 0;
      void nWarn; // الفقرات النادرة التي لم تُحسم تبقى عليها علامة في صفحة التحرير فقط
      const wsf = isWSF(f0);
      $('gvStats').innerHTML = (wsf ? [[f0.ws.units.length, 'ورقة'], [f0.ws.units.reduce((a, u) => a + u.blocks.length, 0), 'مهارة'], ['✓', 'نموذج الإجابة']] : [[perTot(m), 'درجة'], [examItems(f0), 'فقرة'], [units.length, arf ? 'مكوّنات' : mth ? 'فصول' : 'وحدات'], ['✓', mth ? 'الإجابة والمرجعية' : 'نموذج الإجابة']])
        .map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
      $('gvWarn').hidden = !fails.length;
      if (fails.length) $('gvWarn').innerHTML = `<i class="fas fa-triangle-exclamation"></i> ${mth && !GV.st.some((st) => st && GV.secs.some((k) => st[k] === 'err')) ? '' : 'لم يُولَّد: '}${fails.map(esc).join('، ')}. ${mth ? 'راجعها أو أعد توليدها من زر «↻» في صفحة التحرير.' : 'أعد إعداده من زر «↻ القسم» في صفحة التحرير.'}`;
    }
    $('gvKey').checked = $('withKey').checked;
  }, 450);
}
// سجل استخدام لصاحب المنصة (يُقرأ من صفحة المدير فقط): إعدادات التوليد دون نصوص الأسئلة
function logGen(f0, nForms, bad) {
  try {
    const m = (f0 && f0.meta) || {}; const sj = m.subject || 'en';
    const grade = sj === 'math' ? m.mgrade : sj === 'ar' ? m.agrade : sj === 'sc' ? m.sgrade : m.grade;
    const type = isWSF(f0) ? 'worksheet' : lwOf(m) ? 'lesson_worksheet' : perOf(m) ? 'short' : 'final';
    const units = m.units || m.chs || null;
    const row = { subject: sj, grade: grade || null, term: String(m.term || ''), doc_type: type, template: String(m.tmpl || m.mtmpl || m.stmpl || m.amodel || ''), units: units && units.length ? units : null, forms: nForms || 1, items: bad ? 0 : examItems(f0), ok: !bad, ms: Math.max(0, Date.now() - GV.start), detail: { period: m.period || '', pages: PGN || 0 } };
    sb.from('exam_gen_log').insert(row).then(() => {}, () => {});
  } catch (e) {}
}
function gvClose() { $('gv').hidden = true; document.body.style.overflow = ''; navSync(); }
function gvInit() {
  $('gvX').onclick = $('gvEdit').onclick = () => { gvClose(); if ($('gvDone').classList.contains('bad')) showStep(1); };
  $('gvPreview').onclick = () => { gvClose(); openPreview(); };
  $('gvPdf').onclick = () => { gvClose(); exportPDF(); };
  $('gvDoc').onclick = () => { gvClose(); exportDOCX(); };
  $('gvCopy').onclick = () => { gvClose(); copyExam(); };
  $('gvRetry').onclick = () => { gvClose(); showStep(1); generate(); };
  $('gvKey').onchange = () => { $('withKey').checked = $('pvKey').checked = $('gvKey').checked; };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('gv').hidden && !$('gvDone').hidden) gvClose(); });
}
function setSteps(n) {
  [1, 2, 3].forEach((i) => { $('st' + i).classList.toggle('on', i === n); $('st' + i).classList.toggle('done', i < n); });
  $('ln1').classList.toggle('done', n > 1); $('ln2').classList.toggle('done', n > 2);
}

// ===================== المراحل =====================
// زر «رجوع» في المتصفح (سفاري وغيره): يرجع خطوة داخل محك (معاينة ← تحرير ← إعدادات) ولا يقفز إلى إنجاز إلا من الشاشة الأولى
let NAVLAST = 0; let NAVON = false; let NAVPOP = false; let NAVBUSY = false; let NAVT = 0;
const navDepth = () => (($('editor') && !$('editor').hidden) ? 1 : 0) + (($('gv') && !$('gv').hidden) ? 1 : 0) + ($('pv') && $('pv').classList.contains('open') ? 1 : 0);
const navCur = () => (history.state && history.state.d) || 0;
function navSync() {
  if (!NAVON || NAVPOP) return; clearTimeout(NAVT);
  NAVT = setTimeout(() => { // يُجمَّع في دورة واحدة فلا يتعارض إغلاق شاشة مع فتح أخرى
    if (!NAVON || NAVPOP || NAVBUSY) return; const d = navDepth(); let c = navCur();
    try { if (d > c) { while (c < d) { c += 1; history.pushState({ d: c }, ''); } } else if (d < c) { NAVBUSY = true; history.go(d - c); setTimeout(() => { NAVBUSY = false; }, 600); } } catch (e) { NAVON = false; }
  }, 0);
}
function navInit() {
  try {
    history.replaceState({ r: 1 }, ''); history.pushState({ d: 0 }, ''); NAVON = true;
    window.addEventListener('popstate', (e) => {
      if (!NAVON) return; if (NAVBUSY) { NAVBUSY = false; return; }
      const st = e.state;
      if (st && st.r) { // وصلنا إلى بداية محك: الخروج إلى إنجاز
        // رجوعان متتاليان خلال ٣ ثوانٍ يخرجان إلى إنجاز؛ الرجوع الواحد لا يُخرج المستخدم بالخطأ
        if (Date.now() - NAVLAST < 3000) { NAVON = false; history.back(); } else { NAVLAST = Date.now(); history.pushState({ d: 0 }, ''); toast('اضغط «رجوع» مرة أخرى للخروج' + (EXAM ? ' (مسوّدتك محفوظة)' : ''), 3000); }
        return;
      }
      const t = (st && st.d) || 0; NAVPOP = true;
      try {
        while (navDepth() > t) {
          if ($('pv').classList.contains('open')) closePreview();
          else if (!$('gv').hidden) { if ($('gvDone').hidden) break; gvClose(); }
          else if (!$('editor').hidden) showStep(1);
          else break;
        }
      } finally { NAVPOP = false; }
      for (let c = t + 1; c <= navDepth(); c++) history.pushState({ d: c }, ''); // شاشة لا تُغلق (التوليد جارٍ): نعيد الرجوع لها
    });
  } catch (e) { NAVON = false; }
}
function showStep(n) {
  $('setup').hidden = n !== 1; $('editor').hidden = n !== 2;
  setSteps(n);
  $('backEdit').hidden = !(n === 1 && EXAM);
  window.scrollTo(0, 0); navSync();
}

// ===================== الإعدادات =====================
// توزيع أسئلة اختبار رياضيات المتوسط (الفترة ٢٠ درجة · النهائي ٤٠ درجة): عدد فقرات الاختيار والصح والخطأ ودرجات المقالي
const MCS = { per10: { mc: 5, tf: 2, es: 3 }, per10m: { mc: 10, tf: 4, es: 3 }, pper10: { mc: 3, tf: 1, es: 0 }, pper10m: { mc: 6, tf: 2, es: 0 }, per: { mc: 10, tf: 5, es: 5 }, std: { mc: 20, tf: 10, es: 10 }, pper: { mc: 8, tf: 2, es: 0 }, pstd: { mc: 15, tf: 3, es: 0 } };
const ECS = { g: 9, s: 5, v: 9, r: 9, w: 1, wt: { g: 1, s: 1, v: 1, r: 1 } }; const EC_MAX = { g: 20, s: 15, v: 9, r: 9 }; const EC_TOT = 40;
const ecOn = (p) => !!p && p.subject === 'en' && p.tmpl === 'auto' && !perOf(p);
const isEcnt = (p) => ecOn(p) && p.eg != null && p.ew != null;
const ecSum = (c) => { c = c || ECS; const t = c.wt || ECS.wt; return c.g * t.g + c.s * t.s + c.v * t.v + c.r * t.r + (c.w ? 8 : 0); };
const MCW = { per10: { mc: 1, tf: 1 }, per10m: { mc: 0.5, tf: 0.5 }, pper10: { mc: 1, tf: 1 }, pper10m: { mc: 0.5, tf: 0.5 }, per: { mc: 1, tf: 1 }, std: { mc: 1, tf: 1 }, pper: { mc: 1, tf: 1 }, pstd: { mc: 1, tf: 1 } }; // درجة الفقرة: ½ أو ١ أو ٢
const MCWcur = () => MCW[mcMode()] || MCW.per;
const mcWof = (p) => { const w = (p && p.mwt) || MCW[mcModeOf(p.subject, p.mgrade, perK(p), p.mtmpl)] || {}; return { mc: [0.5, 1, 2].includes(+w.mc) ? +w.mc : 1, tf: [0.5, 1, 2].includes(+w.tf) ? +w.tf : 1 }; };
const fmtN = (n) => ARD(String(Math.round(n * 100) / 100)).replace('.', '٫');
// توسيع وحدات الدرجة إلى فقرات بوزنها: ½ = وحدة واحدة لفقرتين، ٢ = وحدتان لفقرة (من الفصل نفسه ما أمكن)
const wfy = (list, w) => {
  if (w === 0.5) return list.flatMap((t) => [{ ...t, mk: 0.5 }, { ...t, mk: 0.5 }]);
  if (w === 2) { const L = [...list].sort((a, b) => a.ci - b.ci); const out = []; for (let i = 0; i + 1 < L.length; i += 2) out.push({ ...L[i], mk: 2 }); if (L.length % 2) out.push({ ...L[L.length - 1], mk: 1 }); return out; }
  return list;
};
const MC_FIXP = { pper10: 6, pper10m: 6, pper: 6, pstd: 18 }; // الابتدائي: الجمع والطرح الرأسي + المسألة اللفظية ثابتان، و«أكمل» يأخذ الباقي (درجتان لكل فقرة)
const MC_ES = { per10: { 3: [3], 2: [2], 0: [] }, per10m: { 3: [3], 2: [2], 0: [] }, pper10: { 0: [] }, pper10m: { 0: [] }, pper: { 0: [] }, pstd: { 0: [] }, per: { 5: [3, 2], 3: [3], 2: [2], 0: [] }, std: { 10: [3, 3, 2, 2], 8: [3, 3, 2], 6: [3, 3], 5: [3, 2], 3: [3], 0: [] } };
const MC_TOT = { per10: 10, per10m: 10, pper10: 10, pper10m: 10, per: 20, std: 40, pper: 20, pstd: 40 };
const mcModeOf = (subj, grade, per, tm) => (subj === 'math' && /^p\d/.test(grade || '') ? (per ? 'pper' + perSfx(per) : 'pstd') : subj === 'math' && /^m\d/.test(grade || '') ? (per ? 'per' + perSfx(per) : (tm || 'std') === 'std' ? 'std' : '') : '');
const mcMode = () => mcModeOf(document.querySelector('#subj .on')?.dataset.v, $('mgrade') ? $('mgrade').value : '', perKUI(), document.querySelector('#mtmpl .on')?.dataset.v);
const MCcur = () => MCS[mcMode()] || MCS.per;
const isMcnt = (p) => !!p && !!mcModeOf(p.subject, p.mgrade, perK(p), p.mtmpl) && p.mtf != null && p.mess != null;
const mcSum = () => { const c = MCcur(); const w = MCWcur(); return c.mc * w.mc + c.tf * w.tf + c.es + (MC_FIXP[mcMode()] || 0); };
const mcKey = (p) => mcModeOf(p.subject, p.mgrade, perK(p), p.mtmpl);
// عدّادات العلوم: الفتري (٢٠) والنهائي «المتوسط — التصحيح الآلي» (٤٠): اختيار وصح وخطأ ومقالي، والبقية ثابتة (رسم/توصيل/مصطلحات)
const SCS = { per10: { mc: 3, tf: 2, es: 3 }, per10m: { mc: 6, tf: 4, es: 3 }, pprim10: { mc: 4, tf: 2, es: 0 }, pprim10m: { mc: 8, tf: 4, es: 0 }, per: { mc: 6, tf: 4, es: 6 }, pprim: { mc: 7, tf: 4, es: 0 }, auto: { mc: 15, tf: 10, es: 5 } };
const SC_ES = { per10: { 3: [['compare', 2], ['define', 1]], 2: [['explain', 2]], 0: [] }, per10m: { 3: [['compare', 2], ['define', 1]], 2: [['explain', 2]], 0: [] }, pprim10: { 0: [] }, pprim10m: { 0: [] }, per: { 6: [['compare', 2], ['explain', 2], ['define', 1], ['calc', 1]], 4: [['compare', 2], ['explain', 2]], 3: [['compare', 2], ['define', 1]], 2: [['explain', 2]], 0: [] }, pprim: { 0: [] }, auto: { 5: [['compare', 2], ['calc', 1], ['explain', 1], ['define', 1]], 3: [['compare', 2], ['define', 1]], 2: [['compare', 2]], 0: [] } };
const SCW = { per10: { mc: 1, tf: 1 }, per10m: { mc: 0.5, tf: 0.5 }, pprim10: { mc: 1, tf: 1 }, pprim10m: { mc: 0.5, tf: 0.5 }, per: { mc: 1, tf: 1 }, pprim: { mc: 1, tf: 1 }, auto: { mc: 1, tf: 1 } };
const SCWcur = () => SCW[scMode()] || SCW.per;
const scWof = (p) => { const w = (p && p.swt) || SCW[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)] || {}; return { mc: [0.5, 1, 2].includes(+w.mc) ? +w.mc : 1, tf: [0.5, 1, 2].includes(+w.tf) ? +w.tf : 1 }; };
const SC_FIX = { per10: 2, per10m: 2, pprim10: 4, pprim10m: 4, per: 4, pprim: 9, auto: 10 }; const SC_TOT = { per10: 10, per10m: 10, pprim10: 10, pprim10m: 10, per: 20, pprim: 20, auto: 40 };
// الجزء الثابت في فتري العلوم يمكن حذفه كله أو إبقاء التوصيل فقط/المصطلحات فقط (الابتدائي): الخيار sfix = all | m | t | none
const SCFX = {}; const SC_FPARTS = { pprim: { m: 4, t: 5 }, pprim10: { m: 2, t: 2 }, pprim10m: { m: 2, t: 2 } };
const scFixSel = (md) => SCFX[md] || 'all';
const scFixOf = (md, sel) => { sel = sel || 'all'; const fp = SC_FPARTS[md]; if (fp) return (sel === 'all' || sel === 'm' ? fp.m : 0) + (sel === 'all' || sel === 't' ? fp.t : 0); if (/^per/.test(md) && sel === 'none') return 0; return SC_FIX[md]; };
const SC_PREF = { compare: ['ت', 'س'], explain: ['س', 'ت'], define: ['م', 'ت'], calc: ['ت', 'س'], analyze: ['س', 'ت'], discuss: ['س', 'ت'] };
const SCET = { per: [], auto: [] }; // نوع كل فقرة مقالية يحدده المعلم (يتجاوز الافتراضي)
const scEtOf = (p) => { const md = scModeOf(p.subject, p.sgrade, perK(p), p.stmpl); return Array.isArray(p.sset) && p.sset.length ? p.sset : (SCET[md] || []); };
const scModeOf = (subj, g, per, tm) => (subj === 'sc' ? (/^[gp]/.test(g || '') ? (per ? 'pprim' + perSfx(per) : '') : per ? 'per' + perSfx(per) : (tm || 'auto') === 'auto' ? 'auto' : '') : '');
const scMode = () => scModeOf(document.querySelector('#subj .on')?.dataset.v, $('sgrade') ? $('sgrade').value : '', perKUI(), document.querySelector('#stmpl .on')?.dataset.v);
const SCcur = () => SCS[scMode()] || SCS.per;
const isScCnt = (p) => !!p && !!scModeOf(p.subject, p.sgrade, perK(p), p.stmpl) && p.smc != null && p.ses != null;
// القيم الافتراضية للتوزيع (لزر «إعادة ضبط التوزيع»)
const DEF = JSON.parse(JSON.stringify({ MCS, MCW, SCS, SCW, ECS }));
const resetObj = (cur, def) => { if (!cur || !def) return; for (const k of Object.keys(cur)) delete cur[k]; Object.assign(cur, JSON.parse(JSON.stringify(def))); };
function distReset(which) {
  try {
    if (which === 'mc') { const md = mcMode(); resetObj(MCS[md], DEF.MCS[md]); resetObj(MCW[md], DEF.MCW[md]); }
    else if (which === 'sc') { const md = scMode(); resetObj(SCS[md], DEF.SCS[md]); resetObj(SCW[md], DEF.SCW[md]); if (SCET[md]) SCET[md] = []; delete SCFX[md]; }
    else if (which === 'ec') resetObj(ECS, DEF.ECS);
    else if (which === 'ep') delete EPS[epK()];
    else if (which === 'ac') { const k = acKeyDom(); delete ACS[k]; delete ACW[k]; }
    savePrefs(); mcntUI(); scntUI(); ecntUI(); epntUI(); acntUI(); toast('أُعيد التوزيع إلى الوضع الافتراضي.');
  } catch (e) { console.error(e); }
}
function prefs() {
  return {
    grade: $('grade').value, term: $('term').value, dirCity: dirCity($('directorate').value), directorate: dirPhrase(dirCity($('directorate').value), document.querySelector('#subj .on')?.dataset.v || 'en'), school: $('school').value.trim(), teacher: $('teacher').value.trim(),
    year: $('year').value.trim(), time: $('time').value.trim(), simple: !!$('simpleMode')?.checked && (document.querySelector('#diff .on')?.dataset.v === 'veasy'), pat: { m: $('patMcq') ? $('patMcq').value : '', c: $('patCustom') ? $('patCustom').value : '', tf: !!$('patTf')?.checked, p: $('patPic') ? $('patPic').value : '' },
    diff: document.querySelector('#diff .on')?.dataset.v || 'medium', cmode: document.querySelector('#cmode .on')?.dataset.v || 'guided',
    tmpl: ((v) => (v === 'autoL' ? 'auto' : v))(document.querySelector('#tmpl .on')?.dataset.v || 'ministry'), bigHead: document.querySelector('#tmpl .on')?.dataset.v === 'autoL', gcount: +(document.querySelector('#gcount .on')?.dataset.v || 9),
    forms: ['A', ...['B', 'C', 'D'].filter((l) => $('f' + l)?.checked)], twoForms: !!$('fB')?.checked, gender: document.querySelector('#gender .on')?.dataset.v || 'm', gman: !!($('gender') && $('gender').dataset.man === '1'),
    period: document.querySelector('#ptype .on')?.dataset.v || '', wk: document.querySelector('#pkind .on')?.dataset.v || '', lw: document.querySelector('#lw .on')?.dataset.v || '', pics: $('perPics') ? $('perPics').checked : true, lwg: +($('lwG') || {}).value || 5, lwv: +($('lwV') || {}).value || 0, lws: +($('lwS') || {}).value || 0, ep: { ...EPcur() }, ptot: document.querySelector('#ptot .on')?.dataset.v === '10' ? 10 : 20, phalf: document.querySelector('#phalf .on')?.dataset.v === 'm' ? 'm' : 'q', subject: document.querySelector('#subj .on')?.dataset.v || 'en', mgraphs: +(document.querySelector('#mgraphs .on')?.dataset.v ?? 3), acm: ACS[acKeyDom()] ? { ...ACS[acKeyDom()] } : null, acw: ACW[acKeyDom()] ? { ...ACW[acKeyDom()] } : null, eg: ECS.g, es: ECS.s, ev: ECS.v, er: ECS.r, ew: ECS.w ? 1 : 0, ewt: { ...ECS.wt }, alsk: arSkipNow(), mmc: MCcur().mc, mtf: MCcur().tf, mess: MCcur().es, mwt: { ...MCWcur() }, smc: SCcur().mc, swt: { ...SCWcur() }, sset: [...(SCET[scMode()] || [])], stf2: SCcur().tf, ses: SCcur().es, mtmpl: document.querySelector('#mtmpl .on')?.dataset.v || 'std', mgrade: $('mgrade') ? $('mgrade').value : 'm3', agrade: $('agrade') ? $('agrade').value : 'm1', sgrade: $('sgrade') ? $('sgrade').value : 'm2', stmpl: document.querySelector('#stmpl .on')?.dataset.v || 'auto', stf: !!($('stf') && $('stf').checked), sfix: scFixSel(scMode()), snoess: !!($('snoess') && $('snoess').checked), snocmp: !!($('scNoCmp') && $('scNoCmp').checked), snoblank: !!($('scNoBlank') && $('scNoBlank').checked), sdiag: scPerOn() ? $('perPics').checked : (!$('sdiag') || $('sdiag').checked), spic: scPerOn() ? $('perPics').checked : (!$('spic') || $('spic').checked), model: document.querySelector('#amodel .on')?.dataset.v || 'A',
  };
}
function termUnits(g, t) { const b = C[g]; const r = b.terms[t] || b.terms[1]; const [a, z] = r; return b.units.filter((u) => u.u >= a && u.u <= z); }
// الصفان الأول والثاني: الفصل الأول فقط حالياً (الجزء الثاني من الكتاب يُضاف لاحقاً)
function fixTerm() { const g = $('grade').value; const has2 = !!(C[g] && C[g].terms[2]); const o = $('term').querySelector('option[value="2"]'); if (o) o.disabled = !has2; if (!has2 && $('term').value === '2') $('term').value = '1'; }
function renderUnits() {
  const p = prefs(); const box = $('units'); box.innerHTML = '';
  for (const u of termUnits(p.grade, p.term).slice().sort((a, b) => a.u - b.u)) {
    const l = document.createElement('label');
    const sk = (lsSkip(`en|${p.grade}|${p.term}`)[u.u]) || [];
    l.innerHTML = `<input type="checkbox" checked value="${u.u}"><span class="un">الوحدة ${u.u}</span><bdi dir="ltr">${esc(u.title)}</bdi><button type="button" class="lsb-t" data-u="${u.u}">القواعد <span class="lsn"></span> ▾</button>`; l.title = u.title;
    box.appendChild(l);
    const pn = document.createElement('div'); pn.className = 'lsp'; pn.hidden = true; pn.dataset.u = u.u;
    pn.innerHTML = `<button type="button" class="lsx all" data-u="${u.u}">كل النقاط</button>` + u.grammar.map((g, gi) => `<button type="button" class="lsx${sk.includes(gi) ? '' : ' on'}" data-u="${u.u}" data-gi="${gi}"><bdi>${esc(g)}</bdi></button>`).join('');
    box.appendChild(pn);
  }
  perApply('units', termUnits(p.grade, p.term).slice().sort((a, b) => a.u - b.u).map(() => 1));
  unitsUI(); enLsCount();
}
function unitsUI() {
  const all = [...document.querySelectorAll('#units input')]; const on = all.filter((x) => x.checked).length;
  $('uCount').textContent = `(${on} من ${all.length})`;
  $('uAll').textContent = on === all.length ? 'إلغاء الكل' : 'تحديد الكل';
}
function enLsCount() {
  document.querySelectorAll('#units .lsp').forEach((pn) => { const all = pn.querySelectorAll('.lsx[data-gi]'); const on = pn.querySelectorAll('.lsx.on[data-gi]'); const t = document.querySelector(`#units .lsb-t[data-u="${pn.dataset.u}"] .lsn`); if (t) t.textContent = on.length === all.length ? '(الكل)' : `(${ARD(on.length)} من ${ARD(all.length)})`; });
}
function selectedUnits() {
  const p = prefs(); const ids = [...document.querySelectorAll('#units input:checked')].map((i) => +i.value); const sk = lsSkip(`en|${p.grade}|${p.term}`);
  // نقاط القواعد غير المختارة تُستبعد (نقطة واحدة على الأقل تبقى دائماً)
  return C[p.grade].units.filter((u) => ids.includes(u.u)).map((u) => { const off = sk[u.u] || []; if (!off.length) return u; const g = u.grammar.filter((_, gi) => !off.includes(gi)); return g.length ? { ...u, grammar: g } : u; });
}
// ===================== الكليشة (صفحة غلاف) =====================
const COV_K = 'enjaz_cover_v1'; const COV_SEL_K = 'enjaz_cover_sel_v2';
/*@@include data/cov_img.js@@*/
const CV = Object.assign({ sel: '', me: false }, lsGet(COV_SEL_K) || {});
const saveCV = () => lsSet(COV_SEL_K, CV);
function coverGet() { const c = lsGet(COV_K); return c && c.img ? c : null; }
const coverBuilt = () => CV.sel === 'b1' || CV.sel === 'b2';
const coverOn = () => coverBuilt() || (CV.sel === 'up' && !!coverGet());
const coverNone = () => !coverOn() && CV.sel === 'none';
const coverAny = () => coverOn() || coverNone();
// بيانات الكليشة من الاختبار (أو من الإعدادات الحالية قبل التوليد)
function covData() {
  const ex = EXAM; const m = ex ? ex.meta : prefs(); const sk = ex ? (ex.subj || 'en') : (document.querySelector('#subj .on')?.dataset.v || 'math');
  const sum = (l) => (l || []).reduce((a, x) => a + (+x.mk || 0), 0);
  let grade = ''; let subj = 'رياضيات'; let secs = [];
  try {
    if (sk === 'ar') { grade = (aspecOf(m) || {}).grade; subj = arSubjName(m.agrade); secs = ex ? ((ex.ar && ex.ar.Q) || []).map((q) => +q.mk || 0) : []; }
    else if (sk === 'en') {
      const pr = /^(wc1|wc2|wc3|tg1|tg2|tg3)$/.test(m.grade || ''); grade = pr ? peGrade(m).ar : (AR_GRADE_EN[m.grade] || ''); subj = 'اللغة الإنجليزية';
      secs = perOf(m) ? enPer(m).mk.filter((x, i) => enPer(m).pres[i]) : pr ? (m.tmpl === 'pC' ? PC_MK : PE_MK).slice() : m.tmpl === 'auto' ? [9, 5, 9, 9, 8] : [8, 9, 9, 9, 5];
    }
    else if (sk === 'sc') { grade = (scSpecOf(m) || {}).grade; subj = 'العلوم'; secs = ex ? ((ex.sc && ex.sc.Q) || []).map((q) => +q.mk || 0) : []; }
    else { grade = (MATH_SPECS[mspecKey(m)] || {}).grade; subj = 'رياضيات'; secs = ex && isMathF(ex) ? mSecOrder(ex).map((k) => sum(ex[k])) : []; }
  } catch {}
  if (!secs.length) secs = [25, 15];
  const hs = (s0) => (sk === 'en' ? String(s0 || '') : hasAr(s0) ? s0 : '');
  return { school: hs(m.school), teacher: hs(m.teacher), dir: mDir(m), yr: ARD(String(m.year || '').trim() || '١٤٤٨'), period: perOf(m), term: m.term === '2' ? 'الثاني' : 'الأول', round: roundAr(m).replace('الدور ', ''), grade: grade || '', subj, time: perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : (sk === 'math' ? 'ساعتان ونصف' : sk === 'en' ? (/^\s*(2|two)\b/i.test(m.time || '') ? 'ساعتان' : /^\s*1\b(?!\.5)/.test(m.time || '') ? 'ساعة' : 'ساعة ونصف') : 'ساعتان'), secs, total: secs.reduce((a, b) => a + b, 0), form: ARD({ A: 1, B: 2, C: 3, D: 4 }[(m.form || 'A')] || 1), qp: window.__qp ? ARD(window.__qp) : '٤' };
}
const cvE = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function cov1HTML(v) {
  const me = CV.me && v.teacher ? cvE(v.teacher) : '';
  const rh = (100 / (v.secs.length + 5.6)).toFixed(2) + '%';
  const rows = v.secs.map((mk, i) => `<tr style="height:${rh}"><td class="q">${ARD(i + 1)}<small>(${ARD(mk)})</small></td><td></td><td></td><td class="nm">${me}</td><td></td><td></td><td></td></tr>`).join('');
  return `<div class="cv cv1">
  <div class="c1top"><div class="r">المملكة العربية السعودية<br>وزارة التعليم<br>${cvE(v.dir)}<br>الشؤون التعليمية<br>إدارة الاختبارات والقبول</div><div class="c"><img src="${LOGO}" alt=""></div><div class="l">${cvE(v.school) || 'مدرسة ....................'}<br>العام الدراسي ${v.yr}هـ<br>الفصل الدراسي (${v.term}) الدور (${v.round})</div></div>
  <div class="c1band"><span class="a">اسم النموذج</span><span class="b">${v.period ? `البيانات الأولية لورقة أسئلة ${v.period === '2' ? 'الفترة الثانية' : 'الفترة الأولى'}` : 'البيانات الأولية لورقة الأسئلة'}</span><span class="a">رقم نموذج</span><span class="n">( ${v.form} )</span></div>
  <table class="c1t"><tr><td class="k">العام الدراسي</td><td>${v.yr}هـ</td></tr><tr><td class="k">الفصل الدراسي</td><td>${v.term}</td></tr><tr><td class="k">الدور</td><td>${v.round}</td></tr><tr><td class="k">الصف / المستوى</td><td><b>${cvE(v.grade)}</b></td></tr><tr><td class="k">المسار</td><td><b>انتظام</b></td></tr><tr><td class="k">المادة</td><td><b>${cvE(v.subj)}</b></td></tr><tr><td class="k">الزمن</td><td><b>${cvE(v.time)}</b></td></tr><tr><td class="k">عدد الأسئلة</td><td><b>${ARD(v.secs.length)}</b></td></tr><tr><td class="k">عدد الأوراق</td><td><b class="cvqp">${v.qp}</b></td></tr></table>
  <table class="c1n"><tr><td class="k">اسم الطالب</td><td></td><td class="k s">رقم الجلوس</td><td class="sv"></td></tr></table>
  <table class="c1m"><tr style="height:1px"><td colspan="7" class="h">بيان تقدير الدرجات</td></tr>
  <tr style="height:1px"><td rowspan="2" class="q h">رقم السؤال<small>(الدرجة)</small></td><td colspan="2" class="h">الدرجة المستحقة</td><td colspan="2" class="h">المصحح</td><td colspan="2" class="h">المراجع</td></tr>
  <tr style="height:1px"><td class="h">رقماً</td><td class="h">كتابة</td><td class="h">الاسم</td><td class="h">التوقيع</td><td class="h">الاسم</td><td class="h">التوقيع</td></tr>
  ${rows}<tr style="height:${rh}"><td class="q">المجموع<small>(${ARD(v.total)})</small></td><td></td><td></td><td class="l" colspan="2">جمعه: ${me}</td><td class="l" colspan="2">راجعه:</td></tr>
  <tr style="height:${rh}"><td class="q">الدرجة بعد المراجعة</td><td colspan="2"></td><td class="l" colspan="4">التوقيع:</td></tr></table></div>`;
}
function cov2HTML(v) {
  const me = CV.me && v.teacher ? cvE(v.teacher) : '';
  const ord = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'];
  const rh = (100 / (v.secs.length + 3.2)).toFixed(2) + '%';
  const rows = v.secs.map((mk, i) => `<tr style="height:${rh}"><td class="q">${ord[i] || ARD(i + 1)}<small>(${ARD(mk)} درجة)</small></td><td></td><td></td><td class="nm">${me}</td><td></td></tr>`).join('');
  return `<div class="cv cv2">
  <div class="c2b"><img src="${COV_IMG.bsm}" alt=""></div>
  <div class="c2box"><div class="r"><img class="kg" src="${COV_IMG.kg}" alt=""><br>وزارة التعليم<br>${cvE(v.dir)}<br><b>${cvE(v.school) || '....................'}</b></div><div class="c"><img src="${LOGO}" alt=""></div><div class="l"><img src="${COV_IMG.v30}" alt=""></div></div>
  <table class="c2n"><tr><td class="k">اسم الطالب</td><td></td></tr></table>
  <table class="c2i"><tr><td class="k">الصف الدراسي</td><td class="k">المادة</td><td class="k">عدد صفحات الأسئلة</td><td class="k">زمن الاختبار</td><td class="k">التاريخ</td></tr><tr><td>${cvE(v.grade)}</td><td>${cvE(v.subj)}</td><td class="cvqp">${v.qp}</td><td>${cvE(v.time)}</td><td>&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/ ${v.yr}هـ</td></tr></table>
  <div class="c2m"><div class="t">${v.period ? `أسئلة اختبار ${v.period === '2' ? 'الفترة الثانية' : 'الفترة الأولى'} – الفصل الدراسي ${v.term} لعام ${v.yr}هـ` : `أسئلة اختبار الفصل الدراسي ${v.term} (الدور ${v.round}) لعام ${v.yr}هـ`}</div>
  <div class="bd"><table><tr style="height:1px"><td rowspan="2" class="k">الأسئلة</td><td colspan="2" class="k">الدرجة</td><td rowspan="2" class="k">المعلم المصحح وتوقيعه</td><td rowspan="2" class="k">المراجع وتوقيعه</td></tr><tr style="height:1px"><td class="k">رقماً</td><td class="k">كتابة</td></tr>${rows}<tr style="height:${rh}"><td class="q">المجموع<small>(${ARD(v.total)})</small></td><td></td><td></td><td></td><td></td></tr></table>
  <ul><li>استفتح بالبسملة والدعاء بالتيسير والتوفيق من الله.</li><li>ثق بنفسك وعقلك وأنك قادر على الحل.</li><li>الكتابة بالقلم لون أزرق في ورقة الإجابة.</li></ul></div></div></div>`;
}
const COV_CSS = `.cv{direction:rtl;font-family:inherit;color:#000;box-sizing:border-box;padding:6px 4px;height:100%;display:flex;flex-direction:column;gap:12px}
.cv table{border-collapse:collapse;width:100%}.cv td{border:1.4px solid #000;padding:5px 8px;text-align:center;font-size:14px;line-height:1.5}.cv small{display:block;font-size:11px;color:#333;font-weight:400}
.cv1{gap:12px;border:3px solid #000;padding:12px 14px;height:calc(100% - 8px)}.cv1 td{font-size:15px}.c1top{display:flex;align-items:center;justify-content:space-between;border-bottom:1.4px solid #000;padding:6px 10px 12px}.c1top .r,.c1top .l{font-size:14px;line-height:1.9;width:36%}.c1top .r{text-align:right}.c1top .l{text-align:right}.c1top .c{text-align:center}.c1top img{height:84px}
.c1band{display:flex;border:1.4px solid #000;background:#c6e0b4;font-weight:700;font-size:15px}.c1band span{padding:6px 10px;border-left:1.4px solid #000;text-align:center}.c1band .b{flex:1;font-weight:700}.c1band .a{color:#c00000}.c1band .n{width:90px;border-left:0}
.c1t td.k{width:50%;font-weight:600}.c1t td{height:34px}.c1n td{height:44px}.c1n td.k{width:15%;font-weight:600}.c1n td.s{width:15%}.c1n td.sv{width:20%}
.c1m{flex:1}.c1m td.h{font-weight:600;background:#fff;padding:7px 8px}.c1m td.q{width:11%;font-weight:600}.c1m tr.sp{display:none}.c1m td.l{text-align:right}.c1m td.nm{font-size:15px;font-weight:700}
.cv2{gap:10px;border:4px double #000;padding:10px 12px;height:calc(100% - 6px)}.c2b{text-align:center}.c2b img{height:62px}.c2box{display:flex;align-items:center;justify-content:space-between;border:1.4px solid #000;padding:8px 12px}.c2box .r{font-size:13px;line-height:1.9;width:38%;text-align:right}.c2box .kg{height:22px}.c2box .c img{height:60px}.c2box .l{width:32%;text-align:left}.c2box .l img{height:72px}
.c2n td{height:42px}.c2n td.k{width:16%;font-weight:700;font-size:16px}.c2i td.k,.c2m td.k{background:#dbe5f1;font-weight:700}.c2i td{height:34px}
.c2m{border:1.4px solid #000;flex:1;display:flex;flex-direction:column}.c2m .t{background:#dbe5f1;font-weight:800;font-size:16px;text-align:center;padding:10px;border-bottom:1.4px solid #000}.c2m .bd{display:flex;gap:10px;padding:10px;flex:1}.c2m .bd table{width:66%;align-self:stretch}.c2m .bd td{height:44px}.c2m .bd td.q{font-weight:700}.c2m .bd td.nm{font-size:15px;font-weight:700}.c2m ul{flex:1;margin:0;padding:10px 14px 0 0;font-size:13px;line-height:2;text-align:right}`;
function coverHTML() {
  if (!coverOn()) return '';
  const g = pvGeom();
  const wrap = (inner) => `<div class="covpg" style="height:${g.pageH}px;overflow:hidden;break-inside:avoid;page-break-inside:avoid">${inner}</div>`;
  if (coverBuilt()) { const v = covData(); return wrap(CV.sel === 'b1' ? cov1HTML(v) : cov2HTML(v)); }
  const c = coverGet(); return wrap(`<div style="height:100%;display:flex;align-items:center;justify-content:center"><img src="${c.img}" alt="" style="max-width:100%;max-height:100%;object-fit:contain"></div>`);
}
// عدد صفحات الأسئلة يُحدَّث بعد الترتيب (الكليشة صفحة مستقلة قبلها)
function covFixPages(root, n, pageH) {
  // صفحات نموذج الإجابة لا تُحسب: نقطع العدّ عند أول صفحة إجابة
  try { const kp = [...root.querySelectorAll('.keypage')].find((e) => e.textContent.trim().length > 0); if (kp && pageH) { const off = kp.getBoundingClientRect().top - root.getBoundingClientRect().top; const qn = Math.round(off / pageH); if (qn >= 1 && qn < n) n = qn; } } catch (e) {}
  window.__qp = Math.max(1, n - 1); root.querySelectorAll('.cvqp').forEach((e) => { e.textContent = ARD(window.__qp); }); }
// ملف Word: الكليشة صورة تُرسَم مسبقاً (قبل بناء الملف)
const COV_DX = { k: '', u: '', w: 0, h: 0 };
async function coverPrep() {
  if (!coverOn()) return;
  if (CV.sel === 'up') { const c = coverGet(); COV_DX.u = c.img; COV_DX.w = c.w; COV_DX.h = c.h; COV_DX.k = ''; return; }
  const g = pvGeom(); const html = coverHTML(); const key = html + g.iw;
  if (COV_DX.k === key) return;
  if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  const host = document.createElement('div'); host.style.cssText = `position:fixed;left:0;top:0;z-index:-1;background:#fff;width:${g.iw}px`; host.innerHTML = `<div class="msheet">${html}</div>`; document.body.appendChild(host);
  try {
    await Promise.race([Promise.all([...host.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 3000))]);
    const cv = await window.html2canvas(host.firstElementChild.firstElementChild, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
    COV_DX.u = cv.toDataURL('image/jpeg', 0.93); COV_DX.w = cv.width; COV_DX.h = cv.height; COV_DX.k = key;
  } finally { host.remove(); }
}
function coverDocx(D, k) {
  if (!coverOn() || !COV_DX.u) return;
  const u8 = b64u8(COV_DX.u); const mw = 640, mh = 930; const r = Math.min(mw / COV_DX.w, mh / COV_DX.h);
  k.push(new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { before: 0, after: 0 }, children: [new D.ImageRun({ data: u8, transformation: { width: Math.round(COV_DX.w * r), height: Math.round(COV_DX.h * r) } }), new D.PageBreak()] }));
}
function covImgToDataUrl(src, maxW) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => { const k = Math.min(1, maxW / im.naturalWidth); const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); res({ img: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height }); }; im.onerror = rej; im.src = src; });
}
async function covFromPdf(file) {
  if (!window.pdfjsLib) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  try { const w = await (await fetch('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js')).text(); window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: 'text/javascript' })); } catch { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; }
  const doc = await window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pg = await doc.getPage(1); const v0 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: Math.min(3, 1500 / v0.width) });
  const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
  const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
  await pg.render({ canvasContext: cx, viewport: vp }).promise;
  return { img: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
}
async function covFromDocx(file) {
  if (!window.JSZip) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
  if (!window.docx || !window.docx.renderAsync) await loadScript('https://cdn.jsdelivr.net/npm/docx-preview@0.3.3/dist/docx-preview.min.js');
  if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;z-index:-1;background:#fff';
  document.body.appendChild(host);
  try {
    await window.docx.renderAsync(await file.arrayBuffer(), host, null, { breakPages: true, ignoreLastRenderedPageBreak: false, inWrapper: false });
    await new Promise((r) => setTimeout(r, 300));
    const pg = host.querySelector('section.docx') || host.firstElementChild;
    const cv = await window.html2canvas(pg, { scale: 1.6, backgroundColor: '#ffffff', useCORS: true });
    return { img: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
  } finally { host.remove(); }
}
// ----- واجهة الإعداد -----
function covUI() {
  const c = coverGet();
  document.querySelectorAll('#covSeg button').forEach((b) => b.classList.toggle('on', b.dataset.v === CV.sel));
  $('covBuiltBox').style.display = coverBuilt() ? 'block' : 'none';
  $('covUpBox').style.display = CV.sel === 'up' ? 'block' : 'none';
  $('covMe').checked = !!CV.me;
  $('covHint').textContent = { '': 'تُطبع ترويسة الورقة المدمجة كما هي.', none: 'تُطبع الأسئلة فقط لتضع كليشة مدرستك عند التصوير.', b1: '', b2: '', up: '' }[CV.sel] || '';
  const th = $('covThumb'); th.style.display = c ? '' : 'none'; if (c) th.src = c.img;
  $('covDel').style.display = c ? '' : 'none';
  $('covMsg').textContent = c ? 'الكليشة: ' + (c.name || '') : 'لم ترفع كليشة بعد.';
  if (typeof pvCovSync === 'function') pvCovSync();
}
function covPreviewModal() {
  if (!coverOn()) return;
  const g = pvGeom(); const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,25,20,.75);overflow:auto;padding:12px;direction:rtl';
  const sc = Math.min(1, (Math.min(window.innerWidth, 820) - 40) / g.iw);
  ov.innerHTML = `<div style="max-width:860px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;color:#fff;margin-bottom:8px"><b>معاينة الكليشة ${CV.sel === 'b1' ? '١' : CV.sel === 'b2' ? '٢' : ''}</b><button type="button" class="btn" id="covPvX">إغلاق</button></div><div style="width:${Math.round(g.iw * sc)}px;height:${Math.round(g.pageH * sc)}px;margin:0 auto;background:#fff;box-shadow:0 4px 30px rgba(0,0,0,.4);overflow:hidden;position:relative"><div class="msheet" style="width:${g.iw}px;transform:scale(${sc});transform-origin:top right;position:absolute;right:0;top:0">${coverHTML()}</div></div><div style="color:#ddd;font-size:12px;text-align:center;margin-top:8px">هكذا تظهر الصفحة الأولى، وتُحدَّث بياناتها تلقائياً مع كل اختبار.</div></div>`;
  document.body.appendChild(ov); ov.querySelector('#covPvX').onclick = () => ov.remove();
}

// ----- توزيع اختبار الفترة وعدّاداته ومعاينة شكل الورقة -----
function mcntUI() {
  const md = mcMode(); const box = $('mcnt'); if (!box) return;
  box.hidden = !md; if (!md) return;
  const C = MCS[md]; const T = MC_TOT[md]; const esOpts = Object.keys(MC_ES[md]).map(Number).sort((a, b) => b - a); const PF = MC_FIXP[md];
  if ($('mcEsRow')) $('mcEsRow').hidden = PF != null;
  if ($('mcFix')) { $('mcFix').hidden = PF == null; if (PF != null) $('mcFix').textContent = `ثابت في النموذج: الجمع والطرح الرأسي والمسألة اللفظية (${ARD(PF)} درجات)، وما يتبقى يملؤه قسم «أكمل» (درجتان لكل فقرة).`; }
  $('mcTitle').textContent = `(المجموع ${ARD(T)} درجة)`;
  const sel = $('mcEs'); const sig = esOpts.join(',');
  if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.innerHTML = esOpts.map((v) => `<option value="${v}">${v === 0 ? 'بدون مقالي' : v === 2 ? 'درجتان' : ARD(v) + ' درجات (' + MC_ES[md][v].map(ARD).join(' + ') + ')'}</option>`).join(''); }
  $('mcV_mc').textContent = ARD(C.mc); $('mcV_tf').textContent = ARD(C.tf); sel.value = String(C.es); const W = MCWcur(); for (const k of ['mc', 'tf']) { const ws = box.querySelector(`[data-wt="${k}"]`); if (ws) ws.value = String(W[k]); }
  if (PF != null) { const rem = T - C.mc * W.mc - C.tf * W.tf - PF; const el0 = $('mcSum'); const ok0 = rem >= 0 && rem % 2 === 0; el0.className = 'mcsum ' + (ok0 ? 'ok' : 'no'); el0.textContent = ok0 ? `المجموع ${ARD(T)} / ${ARD(T)} ✓ — قسم «أكمل»: ${rem / 2 === 0 ? 'بدون فقرات' : rem / 2 === 1 ? 'فقرة واحدة' : rem / 2 === 2 ? 'فقرتان' : ARD(rem / 2) + ' فقرات'} (${ARD(rem)} درجات)` : rem < 0 ? `زاد ${ARD(-rem)} درجات عن ${ARD(T)}، احذف بعض الفقرات` : `يتبقى ${ARD(rem)} درجات لقسم «أكمل» وهي فردية، زد أو انقص فقرة واحدة`; return; }
  const sum = C.mc * W.mc + C.tf * W.tf + C.es; const el = $('mcSum'); const odd = (C.mc * W.mc) % 1 || (C.tf * W.tf) % 1; const ok = sum === T && !odd; const d = Math.abs(T - sum);
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = odd ? 'عدد الفقرات بدرجة ½ يجب أن يكون زوجياً حتى يكون مجموع درجات القسم صحيحاً.' : ok ? `المجموع ${fmtN(sum)} / ${ARD(T)} ✓` : sum < T ? `المجموع ${fmtN(sum)} / ${ARD(T)} — أضف ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'} (فقرات اختيار أو صح وخطأ)` : `المجموع ${fmtN(sum)} / ${ARD(T)} — زاد ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function mcntInit() {
  const box = $('mcnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const C = MCcur(); const k = b.dataset.k; const w = MCWcur()[k]; const st = w === 0.5 ? 2 : 1; C[k] = Math.max(k === 'mc' ? st : 0, Math.min(Math.round(MC_TOT[mcMode()] / w), C[k] + (+b.dataset.d) * st)); savePrefs(); });
  box.addEventListener('change', (e) => { const ws = e.target.closest('[data-wt]'); if (!ws) return; const C = MCcur(); const k = ws.dataset.wt; MCWcur()[k] = +ws.value; if (+ws.value === 0.5 && C[k] % 2) C[k] += 1; savePrefs(); });
  $('mcEs').onchange = () => { MCcur().es = +$('mcEs').value; savePrefs(); };
  $('mcPv').onclick = mcPreviewModal; setTimeout(mcntUI, 0);
  for (const id of ['subjSel', 'mgrade', 'ptype', 'mtmpl']) $(id)?.addEventListener('click', () => setTimeout(mcntUI, 0));
  for (const id of ['subjSel', 'mgrade']) $(id)?.addEventListener('change', () => setTimeout(mcntUI, 0));
}
const mcOk = (p) => { if (!isMcnt(p)) return true; const k = mcKey(p); const w = mcWof(p); const a = (+p.mmc) * w.mc; const b = (+p.mtf) * w.tf; if (a % 1 || b % 1) return false; const r = MC_TOT[k] - a - b - (+p.mess) - (MC_FIXP[k] || 0); return MC_FIXP[k] != null ? r >= 0 && r % 2 === 0 : r === 0; };
function mcPreviewModal() {
  const p = prefs(); const chs = selectedChapters(); const md = mcMode(); const C = MCcur(); const T = MC_TOT[md];
  const ph = '…………………………………………';
  const ess = MC_ES[md][C.es] || []; const PF = MC_FIXP[md]; const W = MCWcur();
  const ex = { v: 1, subj: 'math', meta: { ...p, tmpl: 'math', chs: chs.map((c) => c.n), form: 'A' }, mcq: [], tf: [], essay: [], mt: [], bp: { custom: true } };
  for (let i = 0; i < C.mc; i++) ex.mcq.push({ kind: 'mcq', q: 'نص السؤال يظهر هنا ' + ph, options: ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'], ans: 0, mk: W.mc });
  for (let i = 0; i < C.tf; i++) ex.tf.push({ kind: 'tf', s: 'نص العبارة يظهر هنا ' + ph, ans: true, mk: W.tf });
  ess.forEach((mk) => ex.essay.push({ kind: 'essay', q: 'نص السؤال المقالي يظهر هنا ' + ph, ex: [], steps: [], mk }));
  if (PF != null) { const nA = /^pper/.test(md) ? 1 : 4; const rem = Math.max(0, T - C.mc * W.mc - C.tf * W.tf - PF); for (let i = 0; i < Math.floor(rem / 2); i++) ex.essay.push({ kind: 'fill', q: 'أكمل ... ' + ph.slice(0, 8), answer: '', mk: 2 }); for (const op of ['+', '-']) for (let i = 0; i < nA; i++) ex.essay.push({ kind: 'calc', op, a: op === '+' ? 25 : 48, b: op === '+' ? 13 : 16, answer: op === '+' ? 38 : 32, mk: md === 'pper' ? 2 : 2 }); ex.essay.push({ kind: 'word', q: 'مسألة لفظية تظهر هنا ' + ph, op: '+', a: 10, b: 5, answer: 15, mk: 2 }); }
  let html = ''; try { html = withForm(ex, () => (PF != null ? mathBodyP(false) : mathBody(false))); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const sum = PF != null && mcOk(p) ? T : mcSum();
  return skelModal(sum === T ? '' : ' — المجموع ' + ARD(sum) + ' من ' + ARD(T), html, `<div class="msheet${PF != null ? ' prim' : ''}">`, PF != null ? 'dbl' : 'one');
}


// معاينة شكل الورقة (قبل التوليد): كل صفحة منفصلة بإطارها، مع خيار تحديد عدد الصفحات
function skelModal(note, html, wrapOpen, frame) {
  const g = pvGeom(); const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,25,20,.88);overflow:auto;padding:12px;direction:rtl';
  ov.innerHTML = `<div style="max-width:860px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;color:#fff;margin-bottom:8px"><b>معاينة شكل الورقة${note}<span id="skN" style="font-weight:400;font-size:12.5px"></span></b><span style="display:flex;gap:8px;align-items:center"><label style="font-size:13px">الصفحات <select id="skPg" style="padding:4px"><option value="0">تلقائي</option><option value="1">١</option><option value="2">٢</option><option value="3">٣</option><option value="4">٤</option></select></label><button type="button" class="btn" id="skX">إغلاق</button></span></div><div id="skBody"></div><div style="color:#ddd;font-size:12px;margin:8px 0;text-align:center">عيّنة لشكل الورقة: النصوص مؤقتة، والأسئلة الحقيقية تُولَّد بعد الضغط على «إعداد الاختبار».</div></div>`;
  document.body.appendChild(ov); const body = ov.querySelector('#skBody'); const sel = ov.querySelector('#skPg'); sel.value = String(PGN);
  let seq = 0;
  const draw = async () => {
    const my = ++seq; body.innerHTML = '<div class="pvn" style="color:#fff">جارٍ ترتيب الصفحات…</div>';
    const fit = await pgFit(g, PGN, async (gz) => {
      const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = gz.iw + 'px'; meas.innerHTML = wrapOpen + html + '</div>'; pgCmp(meas, gz); document.body.appendChild(meas);
      await Promise.race([Promise.all([...meas.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 2500))]);
      try { negFix(meas); } catch {} paginate(meas, gz.pageH);
      const n = Math.max(1, Math.ceil((meas.scrollHeight - 24) / gz.pageH)); const inner = meas.innerHTML; meas.remove(); return { n, inner };
    });
    if (my !== seq || !fit) return;
    body.innerHTML = pgPagesHTML(fit.inner, fit.n, g, fit.gz, () => (frame ? `<div class="pgfr${frame === 'dbl' ? ' dbl' : ''}"></div>` : ''));
    ov.querySelector('#skN').textContent = ` · ${fit.n === 1 ? 'صفحة واحدة' : fit.n === 2 ? 'صفحتان' : fit.n + ' صفحات'}${pgNote(fit, PGN)}`;
    const sc = Math.min(1, (Math.min(window.innerWidth, 860) - 40) / A4W);
    body.querySelectorAll('.pvp').forEach((pp) => { pp.style.width = Math.round(A4W * sc) + 'px'; pp.style.height = Math.round(A4H * sc) + 'px'; pp.firstElementChild.style.transform = sc < 1 ? `scale(${sc})` : ''; });
  };
  sel.onchange = () => { pgSet(sel.value); draw(); };
  ov.querySelector('#skX').onclick = () => ov.remove(); draw();
}

// ----- عدّادات العلوم ومعاينة شكل الورقة -----
function scntUI() {
  const md = scMode(); const box = $('scnt'); if (!box) return;
  box.hidden = !md; if (!md) return;
  const C = SCS[md]; const T = SC_TOT[md]; const F = scFixOf(md, scFixSel(md)); const esOpts = Object.keys(SC_ES[md]).map(Number).sort((a, b) => b - a);
  $('scTitle').textContent = `(المجموع ${ARD(T)} درجة)`;
  $('scEsRow').hidden = esOpts.length < 2;
  const sel = $('scEs'); const sig = esOpts.join(',') + (C.es === 0 ? 'z' : '');
  if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.innerHTML = esOpts.filter((v) => v !== 0 || C.es === 0).map((v) => `<option value="${v}">${v === 0 ? 'بدون مقالي' : v === 2 ? 'درجتان' : ARD(v) + ' درجات (' + SC_ES[md][v].map((x) => ARD(x[1])).join(' + ') + ')'}</option>`).join(''); }
  { const slots = SC_ES[md][C.es] || []; const bx = $('scEsTypes'); const cur = SCET[md] || (SCET[md] = []); bx.hidden = !slots.length;
    const OPT = [['compare', 'قارن'], ['explain', 'علّل / فسّر'], ['define', 'عرّف'], ['calc', 'مسألة'], ['analyze', 'حلّل'], ['discuss', 'ناقش']];
    bx.innerHTML = slots.length ? `<div class="muted" style="font-size:12.5px;margin-bottom:4px">نوع كل فقرة مقالية (يمكنك تغييره):</div>` + slots.map(([f, mk], i) => `<div class="mcrow"><span>الفقرة ${ARD(i + 1)} <small class="muted">(${ARD(mk)} ${mk === 1 ? 'درجة' : 'درجات'})</small></span><select data-et="${i}">${OPT.map(([v, t]) => `<option value="${v}"${(SC_PREF[cur[i]] ? cur[i] : f) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('') : ''; }
  $('scV_mc').textContent = ARD(C.mc); $('scV_tf').textContent = ARD(C.tf); sel.value = String(C.es); const W = SCWcur(); for (const k of ['mc', 'tf']) { const ws = box.querySelector(`[data-wt="${k}"]`); if (ws) ws.value = String(W[k]); }
  { const fr = $('scFixRow'); const prim = !!SC_FPARTS[md]; const opts = prim ? [['all', 'توصيل ومصطلحات'], ['m', 'توصيل فقط (بدون مصطلحات)'], ['t', 'مصطلحات فقط (بدون توصيل)'], ['none', 'بدون الجزء الثابت']] : /^per/.test(md) ? [['all', 'رسم علمي أو توصيل'], ['none', 'بدون (احذف هذا السؤال)']] : [];
    fr.hidden = !opts.length; if (opts.length) { const sg = opts.map((o) => o[0]).join(','); if ($('scFixSel').dataset.sig !== md + sg) { $('scFixSel').dataset.sig = md + sg; $('scFixSel').innerHTML = opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); } $('scFixSel').value = scFixSel(md); } }
  $('scFix').textContent = `جزء ثابت في النموذج: ${ARD(F)} درجات (${/^pprim10/.test(md) ? 'توصيل ٢ ومصطلحات ٢' : md === 'pprim' ? 'توصيل ٤ ومصطلحات ٥' : /^per10/.test(md) ? 'رسم علمي أو توصيل (درجتان)' : md === 'per' ? 'رسم علمي أو توصيل' : 'توصيل ٥ ورسم أو مصطلحات ٥'}).`;
  const sum = C.mc * W.mc + C.tf * W.tf + C.es + F; const el = $('scSum'); const odd = (C.mc * W.mc) % 1 || (C.tf * W.tf) % 1; const ok = sum === T && !odd; const d = Math.abs(T - sum);
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = odd ? 'عدد الفقرات بدرجة ½ يجب أن يكون زوجياً حتى يكون مجموع درجات القسم صحيحاً.' : ok ? `المجموع ${fmtN(sum)} / ${ARD(T)} ✓` : sum < T ? `المجموع ${fmtN(sum)} / ${ARD(T)} — أضف ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'} (فقرات اختيار أو صح وخطأ)` : `المجموع ${fmtN(sum)} / ${ARD(T)} — زاد ${fmtN(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function scntInit() {
  const box = $('scnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const C = SCcur(); const k = b.dataset.k; const w = SCWcur()[k]; const st = w === 0.5 ? 2 : 1; C[k] = Math.max(0, Math.min(Math.round(SC_TOT[scMode()] / w), C[k] + (+b.dataset.d) * st)); savePrefs(); });
  box.addEventListener('change', (e) => { const ws = e.target.closest('[data-wt]'); if (!ws) return; const C = SCcur(); const k = ws.dataset.wt; SCWcur()[k] = +ws.value; if (+ws.value === 0.5 && C[k] % 2) C[k] += 1; savePrefs(); });
  $('scFixSel').onchange = () => { SCFX[scMode()] = $('scFixSel').value; savePrefs(); scntUI(); };
  $('scEs').onchange = () => { SCcur().es = +$('scEs').value; SCET[scMode()] = []; savePrefs(); };
  $('scEsTypes').addEventListener('change', (e) => { const sl = e.target.closest('[data-et]'); if (!sl) return; const md = scMode(); const slots = SC_ES[md][SCcur().es] || []; const cur = SCET[md] || (SCET[md] = []); slots.forEach(([f], i) => { if (!SC_PREF[cur[i]]) cur[i] = f; }); cur[+sl.dataset.et] = sl.value; savePrefs(); });
  $('scPv').onclick = scPreviewModal; setTimeout(scntUI, 0);
  for (const id of ['subjSel', 'sgrade', 'ptype', 'stmpl']) $(id)?.addEventListener('click', () => setTimeout(scntUI, 0));
  for (const id of ['subjSel', 'sgrade']) $(id)?.addEventListener('change', () => setTimeout(scntUI, 0));
}
const scOk = (p) => { if (!isScCnt(p)) return true; const md = scModeOf(p.subject, p.sgrade, perK(p), p.stmpl); const w = scWof(p); const a = (+p.smc) * w.mc; const b = (+p.stf2) * w.tf; return !(a % 1) && !(b % 1) && a + b + (+p.ses) + scFixOf(md, p.sfix) === SC_TOT[md]; };
function scPreviewModal() {
  const p = prefs(); const md = scMode(); const C = SCcur(); const T = SC_TOT[md];
  const ph = '…………………………………………';
  const L = scLayout(p, []);
  const Q = L.map((q, qi) => ({ t: `السؤال ${AR_ORD[qi]}`, skill: q.skill, parts: q.parts.map((pt) => {
    const items = pt.items.map((it) => {
      const base = { kind: it.kind, form: it.form || '', mk: it.mk, ci: 0, ch: 0, lv: 'م', li: 0, lesson: '', obj: '', warn: false };
      if (it.kind === 'mcq') return { ...base, stem: 'نص السؤال يظهر هنا ' + ph, options: ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'].slice(0, pt.nopts || 4), ans: 0 };
      if (it.kind === 'tf') return { ...base, s: 'نص العبارة يظهر هنا ' + ph, ans: true };
      if (it.kind === 'match') return { ...base, a: 'العمود (أ) ' + ph.slice(0, 8), b: 'العمود (ب) ' + ph.slice(0, 8) };
      if (it.kind === 'term') return { ...base, s: 'جملة بها مصطلح علمي ..........', answer: 'مصطلح' };
      if (it.kind === 'essay') return { ...base, q: 'نص السؤال المقالي يظهر هنا ' + ph, answer: '', table: null };
      return { ...base, kind: 'essay', q: 'رسم علمي يُرسم عند التوليد: اكتب البيانات المشار إليها بالأرقام ' + ph, answer: '' };
    });
    return { kind: pt.kind === 'diag' ? 'essay' : pt.kind, head: pt.head, nopts: pt.nopts, items };
  }) }));
  Q.forEach((q) => { q.mk = q.parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0); });
  const ex = { v: 1, subj: 'sc', meta: { ...p, tmpl: 'sc', chs: [], form: 'A' }, sc: { Q }, bp: { cells: [] }, mcq: [], tf: [], essay: [] };
  let html = ''; try { html = withForm(ex, () => scBody(false)); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const W = SCWcur(); const sum = C.mc * W.mc + C.tf * W.tf + C.es + scFixOf(md, scFixSel(md));
  return skelModal(sum === T ? '' : ' — المجموع ' + ARD(sum) + ' من ' + ARD(T), html, '<div class="msheet">', 'one');
}

// ----- عدّادات الإنجليزي (قالب التصحيح الآلي) -----
function ecntUI() {
  const box = $('ecnt'); if (!box) return;
  const on = ecOn(prefs()); box.hidden = !on; if (!on) return;
  for (const k of ['g', 's', 'v', 'r']) { $('ecV_' + k).textContent = ARD(ECS[k]); const w = box.querySelector(`[data-wt="${k}"]`); if (w) w.value = String(ECS.wt[k]); }
  $('ecW').value = String(ECS.w);
  const sum = ecSum(); const d = Math.abs(EC_TOT - sum); const el = $('ecSum'); const ok = sum === EC_TOT;
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = ok ? `المجموع ${ARD(sum)} / ${ARD(EC_TOT)} ✓` : sum < EC_TOT ? `المجموع ${ARD(sum)} / ${ARD(EC_TOT)} — أضف ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}` : `المجموع ${ARD(sum)} / ${ARD(EC_TOT)} — زاد ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function epntUI() {
  const box = $('epcnt'); if (!box) return;
  const p = prefs(); const on = p.subject === 'en' && !!perOf(p); box.hidden = !on; if (!on) return;
  const e = EPcur(); const T = perTot(p);
  for (const k of ['rm', 'rt', 'g', 'v', 's']) $('epV_' + k).textContent = ARD(e[k]);
  for (const k of ['r', 'g', 'v', 's']) { const w = box.querySelector(`[data-wt="${k}"]`); if (w) w.value = String(e['w' + k]); }
  $('epTitle').textContent = `(المجموع ${ARD(T)} درجة · اختر درجة الفقرة ½ أو ١ أو ٢)`;
  const sum = enPerSum(p); const d = Math.abs(T - sum); const el = $('epSum'); const ok = Math.abs(sum - T) < 1e-9;
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = ok ? `المجموع ${ARD(sum)} / ${ARD(T)} ✓` : sum < T ? `المجموع ${ARD(sum)} / ${ARD(T)} — أضف ${ARD(d)} درجات` : `المجموع ${ARD(sum)} / ${ARD(T)} — زاد ${ARD(d)} درجات، احذف بعض الفقرات`;
}
function epntInit() {
  const box = $('epcnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const k = b.dataset.k; const c = EPcur(); c[k] = Math.max(0, Math.min(k === 'rt' || k === 'rm' ? 12 : 20, (+c[k] || 0) + (+b.dataset.d))); savePrefs(); epntUI(); });
  box.addEventListener('change', (e) => { const w = e.target.closest('[data-wt]'); if (!w) return; EPcur()['w' + w.dataset.wt] = +w.value; savePrefs(); epntUI(); });
  $('epPv').onclick = epPreviewModal; setTimeout(epntUI, 0);
  for (const id of ['subjSel', 'ptype', 'ptot', 'phalf']) $(id)?.addEventListener('click', () => setTimeout(epntUI, 0));
  for (const id of ['subjSel', 'grade']) $(id)?.addEventListener('change', () => setTimeout(epntUI, 0));
}
function epPreviewModal() {
  const p = prefs(); const ph = '…………………………………………'; const E = enPer(p);
  const mcq = (n) => Array.from({ length: n }, () => ({ kind: 'mcq', stem: 'Question text appears here ' + ph.slice(0, 6), options: ['option one', 'option two', 'option three'], ans: 0 }));
  const ex = { v: 1, meta: { ...p, tmpl: 'per', form: 'A', units: [], grade: p.grade || 'sg1' }, grammar: mcq(E.g), vocab: mcq(E.v), spelling: Array.from({ length: E.s }, () => ({ sentence: 'sample sentence', ot: 'gap', gw: 'w_rd', choices: ['a', 'b', 'c'], ans: 0 })),
    reading: E.pres[0] ? { title: 'Reading passage', passage: 'The passage appears here after generation. ' + ph + '\n' + ph, numbered: false, mcq: mcq(E.mcq), tf: Array.from({ length: E.tf }, () => ({ s: 'Statement text appears here ' + ph.slice(0, 6), ans: true })) } : null,
    composition: null, bp: {}, matchOrder: [], picBox: [] };
  let html = ''; try { html = withForm(ex, () => { ensureOrders(); return ministryBody(false); }); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  return skelModal('', html, '<div class="sheet exp" dir="ltr">', '');
}
function ecntInit() {
  const box = $('ecnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const k = b.dataset.k; ECS[k] = Math.max(0, Math.min(EC_MAX[k], ECS[k] + (+b.dataset.d))); savePrefs(); });
  $('ecW').onchange = () => { ECS.w = +$('ecW').value; savePrefs(); };
  box.addEventListener('change', (e) => { const w = e.target.closest('[data-wt]'); if (!w) return; ECS.wt[w.dataset.wt] = +w.value; savePrefs(); });
  $('ecPv').onclick = ecPreviewModal; setTimeout(ecntUI, 0);
  for (const id of ['subjSel', 'tmpl', 'ptype']) $(id)?.addEventListener('click', () => setTimeout(ecntUI, 0));
  for (const id of ['subjSel', 'grade']) $(id)?.addEventListener('change', () => setTimeout(ecntUI, 0));
}
const ecOk = (p) => !isEcnt(p) || ecSum({ g: +p.eg, s: +p.es, v: +p.ev, r: +p.er, w: p.ew, wt: p.ewt || ECS.wt }) === EC_TOT;
function ecPreviewModal() {
  const p = prefs(); const ph = '…………………………………………';
  const mcq = (n) => Array.from({ length: n }, () => ({ kind: 'mcq', stem: 'Question text appears here ' + ph.slice(0, 6), options: ['option one', 'option two', 'option three'], ans: 0 }));
  const ex = { v: 1, meta: { ...p, tmpl: 'auto', form: 'A', units: [] }, grammar: mcq(ECS.g), vocab: Array.from({ length: ECS.v }, (_, i) => ({ kind: 'picture', word: 'word' + (i + 1), img: '' })),
    spelling: Array.from({ length: ECS.s }, () => ({ sentence: 'sample sentence', ot: 'gap', gw: 'w_rd', choices: ['a', 'b', 'c'], ans: 0 })),
    reading: ECS.r ? { title: 'Reading passage', passage: 'The passage appears here after generation. ' + ph + '\n' + ph, mcq: [], tf: Array.from({ length: ECS.r }, () => ({ s: 'Statement text appears here ' + ph.slice(0, 6), ans: true })) } : null,
    composition: ECS.w ? { mode: 'words', title: '', words: ['word1', 'word2', 'word3', 'word4', 'word5', 'word6', 'word7', 'word8'], model: '' } : null, bp: { custom: true, wt: { ...ECS.wt } }, matchOrder: [] };
  let html = ''; try { html = withForm(ex, () => { ensureOrders(); return autoBody(false); }); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const sum = ecSum();
  return skelModal(sum === EC_TOT ? '' : ' — المجموع ' + ARD(sum) + ' من ' + ARD(EC_TOT), html, '<div class="sheet exp auto" dir="ltr">', '');
}

// ----- عدّادات لغتي ومعاينة شكل الورقة -----
function acntUI() {
  const box = $('acnt'); if (!box) return;
  const p = prefs(); const on = acOn(p) && !!aspec0({ ...p, acm: null }); box.hidden = !on; if (!on) return;
  const c = acCur(); if (!c) { box.hidden = true; return; }
  $('acTitle').textContent = `(المجموع ${ARD(c.tot)} درجة)`;
  $('acRows').innerHTML = Object.keys(c.base.comps).map((k) => `<div class="mcrow"><span>${esc(AR_COMP[k])}</span><span class="mcst"><button type="button" data-k="${k}" data-d="-1">−</button><b>${ARD(c.m[k])}</b><button type="button" data-k="${k}" data-d="1">+</button>${k === 'hand' ? '' : `<select data-wt="${k}" title="درجة الفقرة" style="margin-inline-start:8px"><option value="0.5">½</option><option value="1">١</option><option value="2">٢</option></select>`}</span></div>`).join('');
  { const W0 = acwCur(); $('acRows').querySelectorAll('[data-wt]').forEach((w) => { w.value = String(W0[w.dataset.wt] || (perHalf(p) === 'm' ? 0.5 : 1)); }); }
  const sum = acSum(c.m); const d = Math.abs(c.tot - sum); const el = $('acSum'); const ok = sum === c.tot;
  el.className = 'mcsum ' + (ok ? 'ok' : 'no');
  el.textContent = ok ? `المجموع ${ARD(sum)} / ${ARD(c.tot)} ✓` : sum < c.tot ? `المجموع ${ARD(sum)} / ${ARD(c.tot)} — أضف ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}` : `المجموع ${ARD(sum)} / ${ARD(c.tot)} — زاد ${ARD(d)} ${d === 1 ? 'درجة' : 'درجات'}، احذف بعض الفقرات`;
}
function acntInit() {
  const box = $('acnt'); if (!box) return;
  box.addEventListener('click', (e) => { const b = e.target.closest('.mcst button'); if (!b) return; const c = acCur(); if (!c) return; const k = b.dataset.k; c.m[k] = Math.max(k === 'read' ? 1 : 0, Math.min(c.tot, c.m[k] + (+b.dataset.d))); savePrefs(); });
  box.addEventListener('change', (e) => { const w = e.target.closest('[data-wt]'); if (!w) return; acwCur()[w.dataset.wt] = +w.value; savePrefs(); });
  $('acPv').onclick = acPreviewModal; setTimeout(acntUI, 0);
  for (const id of ['subjSel', 'amodel', 'ptype']) $(id)?.addEventListener('click', () => setTimeout(acntUI, 0));
  for (const id of ['subjSel', 'agrade', 'term']) $(id)?.addEventListener('change', () => setTimeout(acntUI, 0));
}
const acOk = (p) => { if (!acOn(p) || !p.acm) return true; return acSum(p.acm) === perTot(p); };
function acPreviewModal() {
  const p = prefs(); const ph = '…………………………………………'; let ex;
  try { ex = arNewExam(p, 'A'); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const fx = { mcq: (it) => { it.stem = 'نص السؤال يظهر هنا ' + ph; it.options = ['الخيار الأول', 'الخيار الثاني', 'الخيار الثالث', 'الخيار الرابع'].slice(0, it.nopts || 4); it.ans = 0; }, tf: (it) => { it.s = 'نص العبارة يظهر هنا ' + ph; it.ans = true; }, do: (it) => { it.s = 'الجملة تظهر هنا ' + ph.slice(0, 12); it.ins = 'المطلوب'; it.answer = ''; }, hand: (it) => { it.s = 'عبارة الخط تظهر هنا'; }, dict: (it) => { it.text = ''; } };
  ex.ar.Q.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'read') { pt.title = 'عنوان النص'; pt.paras = ['يظهر نص القراءة هنا بعد التوليد. ' + ph + ph]; } pt.items.forEach((it) => { (fx[it.kind] || (() => {}))(it); }); }));
  let html = ''; try { html = withForm(ex, () => arBody(false)); } catch (e) { console.error(e); toast('تعذّر عرض معاينة الشكل.'); return; }
  const c = acCur(); const sum = c ? acSum(c.m) : 0;
  return skelModal(c && sum !== c.tot ? ' — المجموع ' + ARD(sum) + ' من ' + ARD(c.tot) : '', html, '<div class="msheet">', 'one');
}
function covInit() {
  { const st = document.createElement('style'); st.textContent = COV_CSS; document.head.appendChild(st); }
  covUI();
  $('covSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; CV.sel = b.dataset.v; saveCV(); covUI(); if (CV.sel === 'up' && !coverGet()) $('coverFile').click(); });
  $('covMe').onchange = () => { CV.me = $('covMe').checked; saveCV(); };
  $('covPv').onclick = covPreviewModal;
  $('covUp').onclick = () => $('coverFile').click();
  $('covDel').onclick = () => { try { localStorage.removeItem(COV_K); } catch {} if (CV.sel === 'up') CV.sel = ''; saveCV(); covUI(); toast('حُذفت الكليشة.'); };
  $('coverFile').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const n = f.name || ''; const ext = (n.split('.').pop() || '').toLowerCase();
    if (ext === 'doc') { toast('صيغة .doc القديمة غير مدعومة؛ احفظ الملف بصيغة .docx أو PDF ثم ارفعه.', 6000); return; }
    toast('جارٍ تجهيز الكليشة…', 20000);
    try {
      let r;
      if (ext === 'pdf' || f.type === 'application/pdf') r = await covFromPdf(f);
      else if (ext === 'docx') r = await covFromDocx(f);
      else { const u = URL.createObjectURL(f); try { r = await covImgToDataUrl(u, 1500); } finally { URL.revokeObjectURL(u); } }
      if (!lsSet(COV_K, { img: r.img, w: r.w, h: r.h, name: n })) { toast('تعذّر حفظ الكليشة على الجهاز (المساحة ممتلئة).', 5000); return; }
      CV.sel = 'up'; saveCV(); covUI(); toast('تمت إضافة كليشتك وستظهر كأول صفحة.');
    } catch (err) { console.error(err); toast('تعذّر قراءة الملف. جرّب صورة أو PDF آخر.', 5000); }
  };
}
function renderPreviewIfOpen() { try { if ($('pv').classList.contains('open')) renderPreview(); } catch {} }
// ----- عند الطباعة دون كليشة: يختار المعلم ما يناسبه -----
function coverGateNeeded() { return false; } // الاختيار صار مسبقاً من أزرار الكليشة
function coverGate() {
  if (!coverGateNeeded()) return Promise.resolve(true);
  return new Promise((res) => {
    const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,25,20,.6);display:flex;align-items:center;justify-content:center;padding:14px;direction:rtl;overflow:auto';
    const opt = (id, ttl, dsc) => `<button type="button" id="${id}" style="display:block;width:100%;text-align:right;border:1.5px solid #cfd8cf;background:#fff;border-radius:12px;padding:12px 14px;margin-top:10px;cursor:pointer"><b style="display:block;font-size:15px;color:#164f3a">${ttl}</b><span style="display:block;font-size:13px;color:#666;line-height:1.7;margin-top:3px">${dsc}</span></button>`;
    ov.innerHTML = `<div style="max-width:440px;width:100%;background:#fffdf8;border-radius:16px;padding:18px;box-shadow:0 10px 50px rgba(0,0,0,.35)">
      <div style="font-weight:800;font-size:18px;color:#164f3a">قبل الطباعة: ماذا نفعل بكليشة الورقة؟</div>
      <div style="font-size:13px;color:#666;line-height:1.7;margin-top:4px">لم تختر كليشة لهذا الاختبار. اختر ما يناسبك:</div>
      ${opt('cgKeep', 'الإبقاء على الكليشة الحالية', 'تبقى ترويسة الورقة المدمجة (الوزارة والمدرسة والاسم وجدول الدرجات) في أعلى الصفحة الأولى.')}
      ${opt('cgNone', 'حذف الكليشة وإضافتها لاحقاً في المدرسة', 'تُطبع الأسئلة فقط وتبدأ من أعلى الصفحة الأولى، لتضع كليشة مدرستك عند التصوير.')}
      ${opt('cgAdd', 'إضافة كليشة الآن', 'اختر كليشة جاهزة (١ أو ٢) تتحدّث بياناتها تلقائياً، أو ارفع كليشتك من ملف.<br><small style="color:#a15a00">تنبيه: قد تختلف بيانات الكليشة (توزيع الأسئلة والدرجات وغيرها) عن هذا الاختبار، فراجعها بعد إضافتها.</small>')}
      <div style="text-align:left;margin-top:12px"><button type="button" id="cgCancel" style="border:0;background:none;color:#777;cursor:pointer;font-size:13px">إلغاء</button></div></div>`;
    document.body.appendChild(ov);
    const done = (ok) => { ov.remove(); res(ok); };
    ov.querySelector('#cgKeep').onclick = () => { EXAM.cvMode = 'keep'; saveDraft(); done(true); };
    ov.querySelector('#cgNone').onclick = () => { EXAM.cvMode = 'none'; saveDraft(); renderPreviewIfOpen(); done(true); };
    ov.querySelector('#cgAdd').onclick = () => {
      ov.querySelector('div').innerHTML = `<div style="font-weight:800;font-size:18px;color:#164f3a">اختر الكليشة</div>
        ${opt('cg1', 'كليشة ١', 'بيانات أولية لورقة الأسئلة مع جدول تقدير الدرجات.')}${opt('cg2', 'كليشة ٢', 'بالبسملة وشعار الرؤية، وجدول الدرجات بجانب التعليمات.')}${opt('cgUp', 'كليشتي (ملف من عندي)', 'PDF أو Word أو صورة؛ تنسيقها على مسؤوليتك.')}
        <div style="font-size:13px;color:#666;margin-top:10px"><label><input type="checkbox" id="cgMe"${CV.me ? ' checked' : ''}> اكتب اسمي مكان المصحح</label></div>
        <div style="text-align:left;margin-top:12px"><button type="button" id="cgCancel2" style="border:0;background:none;color:#777;cursor:pointer;font-size:13px">إلغاء</button></div>`;
      const pick = (sel) => { CV.sel = sel; CV.me = ov.querySelector('#cgMe').checked; saveCV(); covUI(); ov.remove(); res(false); renderPreviewIfOpen(); covPreviewModal(); toast('عاينتَ الكليشة؟ اضغط التنزيل مرة أخرى لاعتمادها.', 6000); };
      ov.querySelector('#cg1').onclick = () => pick('b1'); ov.querySelector('#cg2').onclick = () => pick('b2');
      ov.querySelector('#cgUp').onclick = () => { CV.me = ov.querySelector('#cgMe').checked; saveCV(); const f = $('coverFile'); ov.remove(); res(false); f.click(); };
      ov.querySelector('#cgCancel2').onclick = () => done(false);
    };
    ov.querySelector('#cgCancel').onclick = () => done(false);
  });
}
function initUI() {
  const sp = lsGet(PREF_KEY) || {};
  covInit();
  $('simpleMode').checked = !!sp.simple; $('simpleMode').onchange = savePrefs;
  if (sp.pat) { $('patMcq').value = sp.pat.m || ''; $('patCustom').value = sp.pat.c || ''; $('patTf').checked = !!sp.pat.tf; $('patPic').value = sp.pat.p || ''; }
  ['patMcq', 'patCustom', 'patTf', 'patPic'].forEach((k) => { $(k).onchange = savePrefs; $(k).oninput = savePrefs; });
  for (const k of ['grade', 'term', 'directorate', 'school', 'teacher', 'year', 'time', 'mgrade']) if (sp[k]) $(k).value = sp[k];
  if (sp.subject) document.querySelectorAll('#subj button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.subject));
  if (sp.ptot) document.querySelectorAll('#ptot button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.ptot)));
  if (sp.phalf) document.querySelectorAll('#phalf button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.phalf)));
  if (sp.pics === false && $('perPics')) $('perPics').checked = false;
  if (sp.lw) document.querySelectorAll('#lw button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.lw)));
  if (sp.lwg) $('lwG').value = String(sp.lwg); if (sp.lwv != null) $('lwV').value = String(sp.lwv); if (sp.lws != null) $('lwS').value = String(sp.lws);
  if (sp.wk) document.querySelectorAll('#pkind button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.wk)));
  if (sp.period) document.querySelectorAll('#ptype button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(sp.period)));
  for (const id of ['subjSel', 'agrade', 'mgrade', 'sgrade', 'grade']) $(id)?.addEventListener('change', () => setTimeout(perUI, 0));
  for (const id of ['ptot', 'phalf']) $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); try { renderUnits(); renderChapters(); } catch {} subjUI(); perUI(); try { mcntUI(); scntUI(); ecntUI(); epntUI(); acntUI(); } catch {} });
  $('lw').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('lw').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (b.dataset.v === 'w') document.querySelectorAll('#ptype button').forEach((x) => x.classList.toggle('on', x.dataset.v === '')); savePrefs(); try { renderUnits(); renderChapters(); } catch {} subjUI(); perUI(); });
  $('perPics').addEventListener('change', savePrefs);
  for (const id of ['lwG', 'lwV', 'lwS']) $(id).addEventListener('change', () => { savePrefs(); perUI(); });
  $('pkind').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('pkind').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); renderUnits(); renderChapters(); subjUI(); perUI(); });
  $('ptype').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('ptype').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); renderUnits(); renderChapters(); subjUI(); perUI(); });
  $('subjSel').value = document.querySelector('#subj .on')?.dataset.v || 'en';
  $('subjSel').addEventListener('change', () => { document.querySelector(`#subj button[data-v="${$('subjSel').value}"]`)?.click(); });
  if (sp.dirCity != null) $('directorate').value = sp.dirCity; else if (sp.directorate) $('directorate').value = dirCity(sp.directorate);
  ENG_NAV = $('secNav').innerHTML;
  $('subj').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#subj button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); subjUI(); perUI(); });
  $('mgrade').onchange = () => { renderChapters(); savePrefs(); };
  if (sp.agrade && !$('agrade').querySelector(`option[value="${sp.agrade}"]`)?.disabled) $('agrade').value = sp.agrade;
  $('agrade').onchange = () => { savePrefs(); subjUI(); };
  if (sp.sgrade && !$('sgrade').querySelector(`option[value="${sp.sgrade}"]`)?.disabled) $('sgrade').value = sp.sgrade;
  $('sgrade').onchange = () => { savePrefs(); subjUI(); };
  if (sp.stmpl) document.querySelectorAll('#stmpl button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.stmpl));
  $('stf').checked = !!sp.stf; $('stf').onchange = savePrefs;
  $('sdiag').checked = sp.sdiag !== false; $('sdiag').onchange = savePrefs; $('spic').checked = sp.spic !== false; $('spic').onchange = savePrefs; $('snoess').checked = !!sp.snoess; $('snoess').onchange = savePrefs;
  $('stmpl').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('stmpl').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); subjUI(); });
  if (sp.model) document.querySelectorAll('#amodel button').forEach((b) => b.classList.toggle('on', b.dataset.v === sp.model));
  $('amodel').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('amodel').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); if (b.dataset.v === 'C' && !coverOn()) { CV.sel = 'b2'; saveCV(); covUI(); } savePrefs(); });
  $('units').addEventListener('click', (e) => {
    const t = e.target.closest('.lsb-t'); if (t) { e.preventDefault(); const pn = document.querySelector(`#units .lsp[data-u="${t.dataset.u}"]`); if (pn) pn.hidden = !pn.hidden; return; }
    const b = e.target.closest('.lsx'); if (!b) return; const pn = b.closest('.lsp'); const p = prefs();
    if (b.classList.contains('all')) pn.querySelectorAll('.lsx[data-gi]').forEach((x) => x.classList.add('on'));
    else { const left = pn.querySelectorAll('.lsx.on[data-gi]').length; if (b.classList.contains('on') && left <= 1) { toast('اترك نقطة قواعد واحدة على الأقل في الوحدة.'); return; } b.classList.toggle('on'); }
    lsSave(pn.dataset.u, [...pn.querySelectorAll('.lsx[data-gi]:not(.on)')].map((x) => +x.dataset.gi), `en|${p.grade}|${p.term}`); enLsCount();
  });
  $('mchs').addEventListener('change', mchsUI);
  $('mchs').addEventListener('click', (e) => {
    const t = e.target.closest('.lsb-t'); if (t) { e.preventDefault(); const pn = document.querySelector(`#mchs .lsp[data-ch="${t.dataset.ch}"]`); if (pn) pn.hidden = !pn.hidden; return; }
    const b = e.target.closest('.lsx'); if (!b) return; const ch = b.dataset.ch; const pn = b.closest('.lsp');
    if (b.classList.contains('all')) pn.querySelectorAll('.lsx[data-li]').forEach((x) => x.classList.add('on')); else b.classList.toggle('on');
    const off = [...pn.querySelectorAll('.lsx[data-li]:not(.on)')].map((x) => +x.dataset.li); lsSave(ch, off); lsCount();
    const inp = document.querySelector(`#mchs input[value="${ch}"]`); if (inp && off.length >= pn.querySelectorAll('.lsx[data-li]').length) { toast('اخترتَ عدم تضمين أي درس من هذا الفصل، فسيُستبعد.'); }
  });
  $('mAll').onclick = () => { const all = [...document.querySelectorAll('#mchs input')]; const v = !all.every((x) => x.checked); all.forEach((x) => { x.checked = v; }); mchsUI(); };
  { const st = document.createElement('style'); st.textContent = MATH_SHEET_CSS; document.head.appendChild(st); }
  { const fs = Array.isArray(sp.forms) ? sp.forms : sp.twoForms ? ['A', 'B'] : ['A']; ['B', 'C', 'D'].forEach((l) => { $('f' + l).checked = fs.includes(l); $('f' + l).onchange = savePrefs; }); }
  if (sp.gender) setGender(sp.gender, !!sp.gman);
  $('gender').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setGender(b.dataset.v, true); savePrefs(); genderAuto(); });
  for (const k of ['teacher', 'school']) $(k).addEventListener('input', () => { genderAuto(); savePrefs(); });
  genderAuto();
  $('diff').innerHTML = LEVELS.map(([v, n], i) => `<button data-v="${v}"${v === 'medium' ? ' class="on"' : ''}><span class="bars">${[0, 1, 2, 3, 4, 5].map((j) => `<i class="${j <= i ? 'f' : ''}" style="height:${4 + j * 2}px"></i>`).join('')}</span>${n}</button>`).join('');
  if (sp.mmc != null) { const md = mcModeOf(sp.subject, sp.mgrade, perK(sp), sp.mtmpl); const c = MCS[md]; if (c && sp.mmc >= 1 && sp.mtf >= 0 && Object.prototype.hasOwnProperty.call(MC_ES[md], sp.mess)) { c.mc = +sp.mmc; c.tf = +sp.mtf; c.es = +sp.mess; if (sp.mwt && MCW[md]) { for (const k of ['mc', 'tf']) if ([0.5, 1, 2].includes(+sp.mwt[k])) MCW[md][k] = +sp.mwt[k]; } } }
  for (const [id, w] of [['mcReset', 'mc'], ['scReset', 'sc'], ['ecReset', 'ec'], ['epReset', 'ep'], ['acReset', 'ac']]) $(id) && ($(id).onclick = () => distReset(w));
  mcntInit(); scntInit(); ecntInit(); epntInit(); acntInit(); arLsInit();
  { const sync = (v) => { try { localStorage.setItem(BW_K, v ? '1' : '0'); } catch {} $('bwOpt').checked = v; $('pvBW').checked = v; if (!v) { try { localStorage.setItem(LN_K, '0'); } catch {} } lnUI(); try { MIMG.clear(); GPNG.clear(); SCPNG.clear(); BWC.clear(); } catch {} };
    const lnUI = () => { const l = lnOn(); $('lnOpt').checked = l; $('pvLN').checked = l; $('lnOptw').hidden = $('pvLNw').hidden = !bwOn(); };
    const syncLn = (v) => { try { localStorage.setItem(LN_K, v ? '1' : '0'); } catch {} if (v && !bwOn()) sync(true); else { lnUI(); try { MIMG.clear(); GPNG.clear(); SCPNG.clear(); BWC.clear(); } catch {} } };
    sync(bwOn()); $('bwOpt').onchange = () => sync($('bwOpt').checked); $('pvBW').onchange = () => { sync($('pvBW').checked); renderPreview(); };
    $('lnOpt').onchange = () => syncLn($('lnOpt').checked); $('pvLN').onchange = () => { syncLn($('pvLN').checked); renderPreview(); }; }
  if (sp.ep && perOf(sp)) { EPS[perK(sp) + (sp.grade === 'wc1' || sp.grade === 'wc2' ? 'w' : '')] = { ...EPD(perHalf(sp), sp.grade), ...sp.ep }; }
  if (sp.acw && sp.agrade) { try { ACW[`${sp.agrade}-${sp.term}-${sp.period || 'f'}${perK(sp).replace(/^\d/, '')}`] = { ...sp.acw }; } catch {} }
  if (sp.acm && sp.agrade) { try { ACS[`${sp.agrade}-${sp.term}-${sp.period || 'f'}${perK(sp).replace(/^\d/, '')}`] = { ...sp.acm }; } catch {} }
  if (sp.eg != null && sp.ew != null) { for (const k of ['g', 's', 'v', 'r']) { const v = +sp['e' + k]; if (v >= 0 && v <= EC_MAX[k]) ECS[k] = v; } ECS.w = sp.ew ? 1 : 0; if (sp.ewt) for (const k of ['g', 's', 'v', 'r']) if ([0.5, 1, 2].includes(+sp.ewt[k])) ECS.wt[k] = +sp.ewt[k]; }
  if (sp.sfix) { const md0 = scModeOf(sp.subject, sp.sgrade, perK(sp), sp.stmpl); if (md0) SCFX[md0] = sp.sfix; }
  if (sp.smc != null) { const md = scModeOf(sp.subject, sp.sgrade, perK(sp), sp.stmpl); const c = SCS[md]; if (c && sp.smc >= 0 && sp.stf2 >= 0 && Object.prototype.hasOwnProperty.call(SC_ES[md], sp.ses)) { c.mc = +sp.smc; c.tf = +sp.stf2; c.es = +sp.ses; if (Array.isArray(sp.sset) && SCET[md]) SCET[md] = sp.sset.filter((x) => SC_PREF[x]).length === sp.sset.length ? [...sp.sset] : []; if (sp.swt && SCW[md]) { for (const k of ['mc', 'tf']) if ([0.5, 1, 2].includes(+sp.swt[k])) SCW[md][k] = +sp.swt[k]; } } }
  for (const id of ['diff', 'cmode', 'tmpl', 'gcount', 'mgraphs', 'mtmpl']) {
    const v = id === 'tmpl' && sp.bigHead && sp.tmpl === 'auto' ? 'autoL' : sp[id] != null ? String(sp[id]) : '';
    if (v) document.querySelectorAll('#' + id + ' button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); savePrefs(); tmplUI(); if (id === 'mtmpl') mtHint(); });
  }
  fixTerm(); tmplUI(); diffUI();
  renderUnits();
  $('grade').onchange = () => { fixTerm(); renderUnits(); tmplUI(); savePrefs(); };
  $('term').onchange = () => { renderUnits(); renderChapters(); savePrefs(); };
  subjUI(); perUI();
  for (const k of ['directorate', 'school', 'teacher', 'year', 'time']) $(k).addEventListener('input', () => { savePrefs(); if (EXAM) { FORMS.forEach((f) => { f.meta[k] = k === 'directorate' ? dirPhrase(dirCity($(k).value), isMathF(f) ? 'math' : 'en') : $(k).value.trim(); }); saveDraft(); } if (k === 'directorate') dirUI(); });
  $('directorate').addEventListener('blur', () => { const c = dirCity($('directorate').value); if (c) $('directorate').value = dirPhrase(c, prefs().subject); dirUI(); });
  dirUI();
  $('genBtn').onclick = generate;
  $('units').addEventListener('change', unitsUI);
  $('uAll').onclick = () => { const all = [...document.querySelectorAll('#units input')]; const v = !all.every((x) => x.checked); all.forEach((x) => { x.checked = v; }); unitsUI(); };
  $('secNav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const el = $(b.dataset.go === 'coverage' ? 'coverage' : 'sec-' + b.dataset.go); if (!el) return; const tb = getComputedStyle(document.querySelector('.toolbar')).position === 'sticky' ? document.querySelector('.toolbar').offsetHeight + 70 : 70; window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - tb, behavior: 'smooth' }); });
  gvInit(); setTimeout(navInit, 0);
  $('backEdit').onclick = () => showStep(2);
  $('newBtn').onclick = () => showStep(1);
  $('pvBtn').onclick = openPreview;
  $('pvClose').onclick = closePreview;
  // «الرئيسية» = صفحة إعداد الاختبار (بداية محك نفسها) لا بوابة إنجليزي/إنجاز؛ المسوّدة تبقى محفوظة ويمكن متابعتها من زر «متابعة تحرير الاختبار الحالي»
  $('pvHome').href = location.pathname; $('pvHome').onclick = (e) => { e.preventDefault(); closePreview(); showStep(1); };
  $('pvCov').onchange = () => { const v = $('pvCov').value; if (v === 'up' && !coverGet()) { toast('ارفع كليشتك أولاً من خيارات «كليشة الغلاف» في صفحة الإعداد.', 4500); pvCovSync(); return; } CV.sel = v; saveCV(); covUI(); renderPreview(); };
  const gated = (fn) => async () => { if (!(await coverGate())) return; try { await coverPrep(); } catch (e) { console.error(e); } fn(); };
  $('pdfBtn').onclick = $('pvPdf').onclick = gated(exportPDF);
  $('docBtn').onclick = $('pvDoc').onclick = gated(exportDOCX);
  $('copyBtn').onclick = $('pvCopy').onclick = copyExam;
  $('withKey').onchange = () => { $('pvKey').checked = $('withKey').checked; if ($('pv').classList.contains('open')) renderPreview(); };
  $('pvKey').onchange = () => { $('withKey').checked = $('pvKey').checked; renderPreview(); };
  $('pvPages').onchange = () => { pgSet($('pvPages').value); renderPreview(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('pv').classList.contains('open')) closePreview(); });
  if (loadDraft(lsGet(DRAFT_KEY))) { renderEditor(); formsUI(); showStep(1); toast('آخر اختبار محفوظ — اضغط «متابعة تحرير الاختبار الحالي» لفتحه.', 4500); }
  $('altBtn').onclick = (e) => { e.stopPropagation(); formMenu(); };
  $('formTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setForm(+b.dataset.i); });
}
function savePrefs() { lsSet(PREF_KEY, prefs()); diffUI(); try { mcntUI(); scntUI(); ecntUI(); acntUI(); } catch (e) { console.error(e); } }
const DIFF_HINT = { veasy: 'جمل قصيرة جداً وكلمات مألوفة ومشتتات واضحة، ونص قراءة نحو ٧٠ كلمة.', easy: 'جمل قصيرة ومشتتات واضحة، ونص قراءة نحو ٩٠ كلمة.', medium: 'مستوى نهاية الفصل المعتاد، ونص قراءة نحو ١٢٠ كلمة.', mhard: 'جمل أطول ومشتتات قريبة وسؤال استنتاج، ونص نحو ١٤٠ كلمة.', hard: 'جمل مركّبة ومشتتات قريبة جداً واستنتاج ومعنى من السياق، ونص نحو ١٦٠ كلمة.', vhard: 'أصعب ما يسمح به المنهج: مشتتات من عائلة الكلمة نفسها واستنتاج وفكرة رئيسة، ونص نحو ١٨٠ كلمة.' };
function diffUI() { const d = document.querySelector('#diff .on')?.dataset.v || 'medium'; if ($('simpleWrap')) $('simpleWrap').hidden = d !== 'veasy'; if ($('patBox')) { const on = d === 'veasy' && !!$('simpleMode').checked; $('patBox').hidden = !on; $('patBox').style.display = on ? 'flex' : 'none'; $('patCustom').hidden = $('patMcq').value !== 'custom'; } const h = $('diffNote') || Object.assign(document.createElement('div'), { id: 'diffNote', className: 'hint' }); h.textContent = DIFF_HINT[d] + ' والأسئلة كلها من المنهج في كل المستويات.'; $('diff').after(h); }
function tmplUI() {
  const prim = isPrimG($('grade').value); const tb = $('tmpl');
  const g34 = isG34($('grade').value);
  tb.querySelector('[data-v=ministry]').hidden = prim; const wsg = isWSG($('grade').value); tb.querySelector('[data-v=pA]').hidden = !prim || wsg; tb.querySelector('[data-v=pB]').hidden = !prim || wsg; tb.querySelector('[data-v=pC]').hidden = !g34 || wsg; tb.querySelector('[data-v=pW]').hidden = !wsg; { const au = tb.querySelector('[data-v=auto]'); if (au) au.style.display = wsg ? 'none' : ''; } tb.querySelector('[data-v=autoL]').hidden = prim;
  if (g34 && tb.dataset.g34 !== $('grade').value) { tb.dataset.g34 = $('grade').value; tb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === (wsg ? 'pW' : 'pC'))); } else if (!g34) delete tb.dataset.g34;
  const cur = tb.querySelector('.on');
  if (!cur || cur.hidden) { const want = wsg ? 'pW' : g34 ? 'pC' : prim ? 'pA' : 'ministry'; tb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === want)); }
  if (prefs().subject !== 'math') $('school').placeholder = prim ? '... Primary School' : '... Intermediate School';
  const auto = prefs().tmpl === 'auto';
  $('gcountBox').hidden = true; $('cmodeBox').hidden = false;
  { const g1 = document.querySelector('#cmode [data-v=guided]'); if (g1) g1.textContent = auto ? 'فقرة بكلمات مساعدة' : 'أسئلة موجّهة'; }
  if (prefs().subject === 'math') { $('gcountBox').hidden = true; $('cmodeBox').hidden = true; }
  if (isPEnT(prefs().tmpl)) { $('cmodeBox').hidden = true; $('tmplHint').textContent = prefs().tmpl === 'pW' ? 'ورقة عمل لكل وحدة مختارة، تركّز على المهارة فقط بأسئلة بسيطة جداً (إجابة أسئلة، حروف، نسخ، تتبّع، ألوان، أضداد، إكمال جمل…) تُولَّد بالذكاء الاصطناعي، بلا جدول مواصفات ولا توزيع للمنهج، ولكل مهارة جدول تقييم. تتنوع الأسئلة في كل مرة، ويمكنك حذف مهارة أو إضافتها أو إعادة توليدها.' : prefs().tmpl === 'pC' ? 'نموذج الصفين الثالث والرابع (ورقة واحدة): أسئلة عامة ٨ (توصيل ٨ أسئلة بإجاباتها) · كتابة موجّهة ٧ (فقرة بكلمات مساعدة ٥ + ترتيب جملتين ٢) · قراءة جمل قصيرة ٥ (جملة الصورة ٢ + إكمال من صندوق ٣) · قواعد ٧ · مفردات ٨ (كلمات تحت الصور) · إملاء ٥. في الكليشة: شعار الوزارة وإدارة التعليم والمدرسة والزمن والعام الدراسي.' : prefs().tmpl === 'pA' ? 'نموذج ١: أسئلة عامة ٧ (توصيل) · تعبير موجّه ٧ (فقرة بكلمات مساعدة + ترتيب كلمات + أضداد) · قراءة جمل قصيرة ٧ (جمل وصور + إكمال من صندوق) · قواعد ٧ (اختيار من ثلاثة) · مفردات ٧ (كلمات تحت الصور) · إملاء ٥ (حروف ناقصة). مع صفحة غلاف وجدول الدرجات.' : 'نموذج ٢: أسئلة عامة ٧ (توصيل) · تعبير موجّه ٧ (إكمال فقرة من صندوق) · قراءة جمل قصيرة ٧ (جمل وصور + نص قصير وسؤالان) · قواعد ٧ (اختيار من ثلاثة) · مفردات ٧ (صور + تعريفات) · إملاء ٥ (اختيار الحرف الناقص، ½ لكل كلمة). مع صفحة غلاف وجدول الدرجات.'; return; }
  $('tmplHint').textContent = auto
    ? 'وفق نموذجك: قواعد 9 (a/b/c) · إملاء 5 (الحرف الناقص) · مفردات 9 (صور وكلمات) · قراءة 9 (صح وخطأ) · كتابة 8 (فقرة بثماني كلمات). كل الأسئلة تُصحَّح آلياً عدا الكتابة (وتصبح آلية أيضاً إن اخترتَ «إكمال من صندوق كلمات» لسؤال التعبير).' + (prefs().bigHead ? ' والرأس كليشة عربية كبيرة: بيانات الاختبار وجدول درجات لكل سؤال وتعليمات للطالب.' : '')
    : 'نموذج الوزارة المعتاد: تعبير 8 · قراءة 9 · قواعد 9 (اختيار + افعل كما هو مطلوب) · مفردات 9 · إملاء 5.';
  if (lwOf(prefs())) { $('tmplWrap').hidden = true; $('gcountBox').hidden = true; $('cmodeBox').hidden = true; }
}
const isAuto = () => (EXAM ? EXAM.meta.tmpl : prefs().tmpl) === 'auto';
let GEN_META = null; // أثناء التوليد: إعدادات الاختبار الجاري توليده (لا المعروض)
const NOPTS = () => (opts3(GEN_META ? GEN_META.tmpl : EXAM ? EXAM.meta.tmpl : prefs().tmpl) ? 3 : 4);
function saveDraft() {
  if (!EXAM) return;
  const pack = JSON.parse(JSON.stringify({ v: 2, forms: FORMS, cur: CUR }));
  pack.forms.forEach((f) => peItems(f).forEach((it) => { if (it.lib) it.img = ''; })); // صور المكتبة تُستعاد منها
  if (!lsSet(DRAFT_KEY, pack)) {
    pack.forms.forEach((f) => peItems(f).forEach((it) => { if (it.img) it.img = ''; }));
    lsSet(DRAFT_KEY, pack);
    toast('الصور كبيرة على الحفظ التلقائي — ستبقى في الصفحة حتى تغلقها.');
  }
}
function loadDraft(d) {
  if (!d) return false;
  const forms = d.v === 2 ? d.forms : d.v === 1 ? [d] : null;
  if (!forms || !forms.length) return false;
  forms.forEach((f, i) => { f.meta.form = f.meta.form || 'ABCD'[i]; peItems(f).forEach((it) => { if (it.lib && !it.img) it.img = libImg(it.word); }); });
  forms.forEach(fixOpts);
  FORMS = forms; CUR = Math.min(d.cur || 0, forms.length - 1); EXAM = FORMS[CUR];
  return true;
}
function setForm(i) {
  if (!FORMS[i]) return;
  CUR = i; EXAM = FORMS[i]; saveDraft(); renderEditor(); formsUI();
  if ($('pv').classList.contains('open')) renderPreview();
}
const PICK = { A: true, B: true, C: true, D: true }; // ما يشمله التنزيل
function formsUI() {
  const many = FORMS.length > 1;
  $('formTabs').hidden = !many;
  $('formTabs').innerHTML = FORMS.map((f, i) => `<button data-i="${i}" class="${i === CUR ? 'on' : ''}">${FORM_SHORT[fLetter(f)]}</button>`).join('');
  $('pickForms').innerHTML = many ? FORMS.map((f) => { const l = fLetter(f); return `<label><input type="checkbox" id="pick${l}" data-l="${l}"${PICK[l] ? ' checked' : ''}> ${FORM_SHORT[l]}</label>`; }).join('') : '';
  $('pickForms').querySelectorAll('input').forEach((x) => { x.onchange = () => { PICK[x.dataset.l] = x.checked; }; });
  $('altBtn').innerHTML = '<i class="fas fa-clone"></i> البديل والدور الثاني';
}
// قائمة: إنشاء أو إعادة توليد اختبار البديل / الدور الثاني / بديل الدور الثاني
function formMenu() {
  let m = $('formMenu'); if (m) { m.remove(); return; }
  m = document.createElement('div'); m.id = 'formMenu'; m.className = 'fmenu';
  m.innerHTML = ['B', 'C', 'D'].map((l) => { const has = FORMS.some((f) => fLetter(f) === l); return `<button type="button" class="btn sec sm" data-l="${l}"><i class="fas fa-${has ? 'rotate' : 'plus'}"></i> ${has ? 'إعادة توليد' : 'إنشاء'} ${FORM_LABEL[l]}</button>`; }).join('');
  document.body.appendChild(m);
  const r = $('altBtn').getBoundingClientRect(); const w = m.offsetWidth;
  m.style.top = Math.min(innerHeight - m.offsetHeight - 8, r.bottom + 6) + 'px'; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  m.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; m.remove(); const l = b.dataset.l; isMath() ? mathGenerateForm(l, false) : generateForm(l, false); };
  setTimeout(() => document.addEventListener('click', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', off); } }), 0);
}

// ===================== مخطط الشمول =====================
function roundRobin(units, listOf, n, used) {
  const pools = units.map((u) => ({ u, list: shuffle(listOf(u)).filter((x) => !used || !used.has(x.toLowerCase())) }));
  const out = []; let guard = 0;
  while (out.length < n && guard++ < 200) {
    let added = false;
    for (const p of shuffle(pools)) {
      if (out.length >= n) break;
      const x = p.list.shift(); if (!x) continue;
      if (used) { if (used.has(x.toLowerCase())) continue; used.add(x.toLowerCase()); }
      out.push({ unit: p.u.u, unitTitle: p.u.title, target: x, words: shuffle(p.u.vocab) });
      added = true;
    }
    if (!added) { if (used) break; pools.forEach((p) => { p.list = shuffle(listOf(p.u)); }); }
  }
  return out;
}
function buildBlueprint(units, p, exclude) {
  p = p || (EXAM ? EXAM.meta : prefs());
  const auto = p.tmpl === 'auto'; const per = p.tmpl === 'per';
  const cust = isEcnt(p);
  const g = roundRobin(units, (u) => u.grammar, per ? enPer(p).g : cust ? +p.eg : auto ? (p.gcount === 18 ? 18 : 9) : 14);
  const doIdx = auto || per ? new Set() : new Set([1, 5, 9, 12]);
  const grammar = g.map((s, i) => ({ ...s, kind: doIdx.has(i) ? 'do' : 'mcq' }));
  const used = new Set(exclude || []); // في النموذج البديل: كلمات النموذج أ مستبعدة
  // كلمات الاختبارات الأخيرة تُتجنَّب إن أمكن (وإن نفدت كلمات الوحدات نكمل منها)
  const recentW = recentWords(p.grade);
  const rr = (us, listOf, n) => { const u2 = new Set([...used, ...recentW]); const a = roundRobin(us, listOf, n, u2); a.forEach((x) => used.add(x.target.toLowerCase())); if (a.length < n) { const b = roundRobin(us, listOf, n - a.length, used); return a.concat(b); } return a; };
  const single = (u) => u.vocab.filter((w) => /^[a-z]{4,}$/i.test(w));
  const nSp = per ? enPer(p).s : cust ? +p.es : auto ? 5 : 10;
  let spL = per && (p.grade === 'wc1' || p.grade === 'wc2') ? rr(units, (u) => single(u).filter((w) => libImg(w)), nSp) : []; // الصفان الأول والثاني: كلمات لها صور أولاً
  if (spL.length < nSp) spL = spL.concat(rr(units, single, nSp - spL.length));
  const spelling = spL.map((s) => ({ ...s, kind: 'spell' }));
  const wsgP = p.grade === 'wc1' || p.grade === 'wc2'; const perPic = per && !wsgP && p.pics === true; // الفتري للمتوسط: خيار «إضافة صور»
  const kinds = per ? (perPic ? [...Array(Math.ceil(enPer(p).v / 2)).fill('picture'), ...Array(enPer(p).v - Math.ceil(enPer(p).v / 2)).fill('mcq')] : Array(enPer(p).v).fill(wsgP ? 'picture' : 'mcq')) : auto ? Array(cust ? +p.ev : 9).fill('picture') : [...Array(4).fill('mcq'), ...Array(4).fill('match'), ...Array(6).fill('picture'), ...Array(4).fill('odd')];
  let nPic = kinds.filter((k) => k === 'picture').length;
  // الأولوية لكلمات لها صورة في المكتبة، ثم بقية الكلمات المحسوسة
  PIC_GRADE = p.grade; let pw = rr(units, (u) => u.vocab.filter((w) => picW(w)), nPic);
  if (pw.length < nPic) pw = pw.concat(roundRobin(units, (u) => u.vocab.filter((w) => PICTURABLE.has(w.toLowerCase())), nPic - pw.length, used));
  if (pw.length < nPic) { // وحدات قليلة الكلمات المحسوسة: نكمل من كل وحدات الكتاب
    const all = C[p.grade].units; pw = pw.concat(roundRobin(all, (u) => u.vocab.filter((w) => PICTURABLE.has(w.toLowerCase())), nPic - pw.length, used));
  }
  if (perPic) { // كلمات لها صورة فعلية في المكتبة فقط؛ وما لا يتوفر له صورة يصير سؤال اختيار عادياً
    pw = pw.filter((w) => picW(w.target)); if (pw.length < nPic) pw = pw.concat(roundRobin(C[p.grade].units, (u) => u.vocab.filter((w) => picW(w)), nPic - pw.length, used));
    pw = pw.filter((w) => libImg(w.target)).slice(0, nPic);
    for (let i = kinds.length - 1; i >= 0 && nPic > pw.length; i--) if (kinds[i] === 'picture') { kinds[i] = 'mcq'; nPic--; }
  }
  const vw = rr(units, (u) => u.vocab, kinds.length - nPic);
  let pi = 0, oi = 0;
  const vocab = kinds.map((k) => ({ ...(k === 'picture' ? (pw[pi++] || vw[oi++ % Math.max(1, vw.length)]) : (vw[oi++] || vw[0])), kind: k }));
  const lastR = new Set(histFor(p.grade).slice(0, 2).map((h) => h.ru)); const lastC = new Set(histFor(p.grade).slice(0, 2).map((h) => h.cu));
  const order = shuffle(units).sort((a, b) => (lastR.has(a.u) ? 1 : 0) - (lastR.has(b.u) ? 1 : 0));
  if (order.length > 2 && lastC.has(order[1].u)) { const k = order.findIndex((u, i) => i > 1 && !lastC.has(u.u)); if (k > 1) [order[1], order[k]] = [order[k], order[1]]; }
  const ru = order[0]; const cu = order[1] || order[0];
  return {
    grammar: [...grammar.filter((x) => x.kind === 'mcq'), ...grammar.filter((x) => x.kind === 'do')], vocab, spelling,
    reading: (per && !enPer(p).pres[0]) || (cust && !+p.er) ? null : { kind: 'reading', unit: ru.u, unitTitle: ru.title, target: ru.reading, words: shuffle(ru.vocab) }, custom: cust, wt: cust ? { ...(p.ewt || { g: 1, s: 1, v: 1, r: 1 }) } : null,
    composition: per || (cust && !p.ew) ? null : { kind: 'composition', unit: cu.u, unitTitle: cu.title, target: cu.writing, words: shuffle(cu.vocab) },
  };
}

// ===================== التوليد =====================
// طلب التوليد: إن فشل (رد غير صالح أو انقطاع) نعيده فوراً — كل محاولة يبدأها الخادم بمفتاح مختلف
// لا حدّ على عدد الطلبات المتزامنة (المرحلة التجريبية): كل الطلبات تُرسل معاً كما كانت
const genSlot = async () => () => {};
// فشل قسم واحد لا يعني توقف الخدمة (بقية الأقسام تنجح وتكمل الاختبار): لا نُظهر صفحة «نعود قريبًا»
// إلا إذا تكرّر الفشل ولم ينجح أي طلب خلال ٨ ثوانٍ بعد أول فشل
const KX = { ok: 0, fails: 0, t: 0, timer: null };
function kxFail() {
  const now = Date.now();
  if (!KX.t || now - KX.t > 30000) { KX.fails = 0; KX.t = now; }
  KX.fails++;
  if (KX.timer) return;
  const t0 = KX.t;
  KX.timer = setTimeout(() => { KX.timer = null; if (KX.fails >= 2 && KX.ok < t0) maintOn(10); KX.fails = 0; KX.t = 0; }, 8000);
}
async function genInvoke(body, tries = 4) {
  { const P = prefs(); if (body && body.ctx && P.simple && P.pat && P.pat.tf) body.ctx.tfAlt = true; }
  let last = null;
  for (let a = 0; a < tries; a++) {
    if (a) await new Promise((r) => setTimeout(r, 1500 * a + Math.random() * 1500)); // مهلة قصيرة قبل الإعادة
    const rel = await genSlot(); let rr;
    try {
    // إن تأخّر الرد أكثر من ٢٠ ثانية (مفتاح بطيء) نرسل نسخة ثانية معاً ونأخذ أسرع رد ناجح؛ الجودة نفسها
    const call = () => sb.functions.invoke('exam-generate', { body });
    rr = await new Promise((res) => {
      let n = 1; let done = false; let lastR = null;
      const fin = (r) => { n--; if (done) return; if (!r.error && r.data && !r.data.failed) { done = true; clearTimeout(tm); res(r); } else { lastR = r; if (n <= 0) { done = true; clearTimeout(tm); res(lastR); } } };
      const tm = setTimeout(() => { if (!done) { n++; call().then(fin, (e) => fin({ error: e, data: null })); } }, 20000);
      call().then(fin, (e) => fin({ error: e, data: null }));
    });
    } finally { rel(); }
    const { data, error } = rr;
    if (error) {
      let code = ''; try { const j = await error.context.json(); code = j.code || j.detail || ''; } catch {}
      if (code === 'forbidden' || code === 'auth') throw new Error(code === 'forbidden' ? 'غير مسموح' : 'انتهت الجلسة — سجّل الدخول من جديد');
      last = new Error('تعذّر الاتصال'); continue;
    }
    if (data && !data.failed) { KX.ok = Date.now(); return data; }
    if (data && data.reason === 'keys_exhausted') { kxFail(); throw new Error('الخدمة متوقفة مؤقتًا بسبب الإقبال الكبير'); }
    last = new Error('تعذّر التوليد، حاول مرة أخرى');
  }
  throw last;
}
async function callSection(section, items, ctx, meta) {
  const p = meta || (EXAM ? EXAM.meta : prefs());
  const body = { section, grade: C[p.grade].name + ' (' + GRADE_EN[p.grade] + ')', term: p.term, difficulty: p.diff, items, ctx: { simple: !!p.simple, ...extraCtx(section, p), ...(ctx || {}), nopts: opts3(p.tmpl) ? 3 : 4 } };
  return genInvoke(body);
}
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
function normMCQ(raw, spec, n = NOPTS()) {
  let options = (Array.isArray(raw?.options) ? raw.options : []).map(norm).filter(Boolean).slice(0, n);
  const ansText = norm(raw?.answer);
  let ans = options.findIndex((o) => o.toLowerCase() === ansText.toLowerCase());
  const ok = options.length === n && ans >= 0;
  if (ok) { const correct = options[ans]; options = shuffle(options); ans = options.indexOf(correct); }
  while (options.length < n) options.push('');
  return { ...spec, stem: norm(raw?.stem || raw?.q), options, ans: Math.max(0, ans), warn: !ok };
}
function normGrammar(raw, spec) {
  if (spec.kind === 'do') return { ...spec, sentence: norm(raw?.sentence), instruction: norm(raw?.instruction), answer: norm(raw?.answer), warn: !raw?.sentence };
  return normMCQ(raw, spec);
}
function normVocab(raw, spec) {
  if (spec.kind === 'match') return { ...spec, word: norm(raw?.word || spec.target), meaning: norm(raw?.meaning), warn: !raw?.meaning };
  if (spec.kind === 'picture') {
    const word = libImg(spec.target) ? spec.target : norm(raw?.word || spec.target);
    const img = libImg(word); return { ...spec, word, img, lib: !!img };
  }
  return normMCQ(raw, spec);
}
// الأداة (لا الذكاء الاصطناعي) تحذف حرفاً واحداً — ليس الأول — وتختار بديلين من الحروف المتشابهة
function gapWord(word) {
  const w = String(word || '');
  const cand = []; for (let i = 1; i < w.length; i++) { const ch = w[i].toLowerCase(); if (CONF[ch] && w[i - 1].toLowerCase() !== ch && (w[i + 1] || '').toLowerCase() !== ch) cand.push(i); }
  if (!cand.length) return null;
  const mid = cand.filter((i) => i < w.length - 1); const pos = (mid.length ? mid : cand)[Math.floor(Math.random() * (mid.length ? mid : cand).length)];
  const ch = w[pos].toLowerCase(); const ds = CONF[ch].split('').filter((x) => x !== ch).slice(0, 2);
  const choices = shuffle([ch, ...ds]);
  return { gapped: w.slice(0, pos) + '_' + w.slice(pos + 1), choices, ans: choices.indexOf(ch) };
}
function normSpell(raw, spec) {
  const word = norm(raw?.word || spec.target); let sentence = norm(raw?.sentence);
  if (sentence && !/_/.test(sentence)) {
    const re = new RegExp('\\b' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
    const mm = sentence.match(re); const g = gapWord(mm ? mm[0] : word);
    if (mm && g) return { ...spec, word, gw: g.gapped, sentence: sentence.replace(re, g.gapped), choices: g.choices, ans: g.ans, warn: false };
  }
  const choices = (Array.isArray(raw?.choices) ? raw.choices : []).map((c) => norm(c).slice(0, 2)).filter(Boolean).slice(0, 3);
  const ans = choices.findIndex((c) => c.toLowerCase() === norm(raw?.answer).toLowerCase());
  const ok = choices.length === 3 && ans >= 0 && /_/.test(raw?.sentence || '');
  while (choices.length < 3) choices.push('');
  return { ...spec, word: norm(raw?.word || spec.target), sentence: norm(raw?.sentence), choices, ans: Math.max(0, ans), warn: !ok };
}
// ===== Orthography (قالب التصحيح الآلي): ثلاثة أنواع من كلمات المنهج نفسها =====
// right: اختر الكلمة الصحيحة · wrong: أي كلمة خاطئة الإملاء · gap: أكمل الكلمة بحرف
const ORTHO_STEM = { right: 'Choose the correctly spelled word.', wrong: 'Which word is misspelled?', gap: 'Complete the word:' };
// أخطاء إملائية شائعة لدى الطلاب، لا أحرف عشوائية
function misspell(word) {
  const w = String(word || '').toLowerCase(); const out = new Set(); const V = 'aeiou'; const isV = (ch) => !!ch && V.includes(ch);
  const add = (x) => { if (x && x !== w && x.length >= 3 && /^[a-z]+$/.test(x)) out.add(x); };
  for (let i = 1; i < w.length - 1; i++) { // حرف علة مفرد بحرف علة قريب (pencil→pincil)
    const sw = { a: 'e', e: 'i', i: 'e', o: 'u', u: 'o' }[w[i]]; if (sw && !isV(w[i - 1]) && !isV(w[i + 1])) add(w.slice(0, i) + sw + w.slice(i + 1));
  }
  for (let i = 1; i < w.length; i++) if (w[i] === w[i - 1] && !isV(w[i])) add(w.slice(0, i) + w.slice(i + 1)); // حرف مضعّف يصير مفرداً (address→adress)
  for (let i = 1; i < w.length - 1; i++) if (!isV(w[i]) && isV(w[i - 1]) && isV(w[i + 1]) && 'lrtnmps'.includes(w[i])) add(w.slice(0, i + 1) + w.slice(i)); // تضعيف خاطئ
  [['ph', 'f'], ['ck', 'k'], ['gh', 'g'], ['wh', 'w'], ['kn', 'n'], ['wr', 'r'], ['ie', 'ei'], ['ei', 'ie'], ['ea', 'ee'], ['ou', 'ow'], ['tion', 'sion']].forEach(([a, b]) => { const k = w.indexOf(a); if (k >= 0) add(w.slice(0, k) + b + w.slice(k + a.length)); });
  for (let i = 1; i < w.length; i++) if (w[i] === 'c' && w[i + 1] !== 'h' && w[i + 1] !== 'k' && w[i - 1] !== 's') add(w.slice(0, i) + ('eiy'.includes(w[i + 1] || 'x') ? 's' : 'k') + w.slice(i + 1)); // c تُكتب بصوتها
  if (/y$/.test(w) && !isV(w[w.length - 2])) add(w.slice(0, -1) + 'i');
  if (/[^e]e$/.test(w) && w.length > 4) add(w.slice(0, -1)); // حذف e الأخيرة
  for (let i = 1; i < w.length - 1; i++) if ('ea'.includes(w[i]) && (isV(w[i - 1]) || isV(w[i + 1]))) add(w.slice(0, i) + w.slice(i + 1)); // حرف علة من تجمّع (restaurant→resturant)
  for (let i = 1; i < w.length - 1; i++) if ((w[i] === 'h' && 'gwr'.includes(w[i - 1])) || (w[i] === 'u' && w[i - 1] === 'g')) add(w.slice(0, i) + w.slice(i + 1)); // حرف صامت (neighborhood→neigborhood)
  return [...out];
}
// خطآن مختلفان النوع، ليسا كلمتين من المنهج
function twoMisspell(word, S) {
  const c = misspell(word).filter((x) => !S.has(x)); if (c.length < 2) return null;
  const a = c[0]; const rest = shuffle(c.slice(1)); const b = rest.find((x) => [...x].filter((ch, i) => ch !== a[i]).length > 0 && x.length !== a.length) || rest[0];
  return shuffle([a, b]);
}
function orthoMix(list, p, pool) {
  const S = vocabSet(p.grade); const used = new Set(list.map((x) => String(x.word || '').toLowerCase()));
  const others = shuffle([...new Set((pool || []).filter((w) => /^[a-z]{4,10}$/.test(w) && !used.has(w)))]); // أسماء العلم (Riyadh) لا تدخل
  const plan = shuffle(['right', 'right', 'gap', 'gap', 'wrong']);
  return list.map((it, i) => {
    const t = plan[i % plan.length]; const w = String(it.word || '');
    if (t === 'gap' || !/^[a-z]{4,}$/.test(w)) return { ...it, ot: 'gap' };
    if (t === 'right') { const m = twoMisspell(w, S); if (!m) return { ...it, ot: 'gap' }; const ch = shuffle([w, ...m]); return { ...it, ot: 'right', choices: ch, ans: ch.indexOf(w) }; }
    const m = misspell(w).filter((x) => !S.has(x)); const o2 = others.splice(0, 2);
    if (!m.length || o2.length < 2) return { ...it, ot: 'gap' };
    const bad = m[Math.floor(Math.random() * Math.min(3, m.length))]; const ch = shuffle([bad, ...o2.map((x) => x.toLowerCase())]);
    return { ...it, ot: 'wrong', choices: ch, ans: ch.indexOf(bad) };
  });
}
// نص سؤال الإملاء في قالب التصحيح الآلي
function orthoStem(q) { return q.ot === 'right' || q.ot === 'wrong' ? ORTHO_STEM[q.ot] : `${ORTHO_STEM.gap} ${spellGap(q).replace(/_+/g, '__')}`; }
function normReading(d, spec) {
  const tm = GEN_META ? GEN_META.tmpl : (EXAM ? EXAM.meta.tmpl : prefs().tmpl); const per = tm === 'per';
  const EP = enPer(GEN_META || (EXAM && EXAM.meta) || prefs());
  const mcq = (d?.mcq || []).slice(0, per ? EP.mcq : 5).map((q) => normMCQ({ ...q, stem: q.q }, {}));
  const auto = tm === 'auto';
  const tf = (d?.tf || []).slice(0, per ? EP.tf : auto ? ((GEN_META || (EXAM && EXAM.meta) || {}).er != null && ecOn(GEN_META || EXAM.meta) ? +(GEN_META || EXAM.meta).er : 9) : 4).map((t) => ({ s: norm(t.s), ans: t.answer === true || String(t.answer).toLowerCase() === 'true' }));
  // قطعة عادية بفقرات (لا أسطر مرقّمة)
  let paras;
  if (Array.isArray(d?.paragraphs)) paras = d.paragraphs.map(norm).filter(Boolean);
  else if (Array.isArray(d?.lines)) paras = [d.lines.map((x) => norm(x).replace(/^line\s*\d+\s*[:.\-]\s*/i, '')).join(' ')];
  else paras = String(d?.passage || '').split(/\n+/).map((x) => norm(x).replace(/^line\s*\d+\s*[:.\-]\s*/i, '')).filter(Boolean);
  return { ...spec, title: norm(d?.title), passage: paras.join('\n'), numbered: false, mcq, tf, warn: auto ? tf.length < 9 : per ? mcq.length < EP.mcq || tf.length < EP.tf : mcq.length < 5 || tf.length < 4 };
}
function normComposition(d, spec) {
  if (d?.mode === 'words') return { ...spec, mode: 'words', title: norm(d.title), words: (d.words || []).map(norm).filter(Boolean).slice(0, 10), model: norm(d.model) };
  if (d?.mode === 'wordbox') {
    let para = norm(d.paragraph); let ans = (d.answers || []).map(norm).slice(0, 8);
    // إن أعاد النموذج الفقرة كاملة بلا فراغات: نحوّل كلمات الصندوق إلى فراغات بأنفسنا، وترتَّب الإجابات بحسب ظهورها في الفقرة
    if (para && ans.length && !/_{2,}/.test(para)) {
      const hits = []; const taken = [];
      ans.forEach((w) => {
        if (!w) return; const re = new RegExp('(?<![A-Za-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '(?![A-Za-z])', 'ig'); let m;
        while ((m = re.exec(para))) { const i = m.index, e = i + m[0].length; if (!taken.some(([x, y]) => i < y && e > x)) { taken.push([i, e]); hits.push({ i, e, w }); break; } }
      });
      if (hits.length >= 3) { hits.sort((x, y) => x.i - y.i); for (let k = hits.length - 1; k >= 0; k--) para = para.slice(0, hits[k].i) + '____' + para.slice(hits[k].e); ans = hits.map((h) => h.w); }
    }
    return { ...spec, mode: 'wordbox', title: norm(d.title), instructions: norm(d.instructions) || 'Fill in the blanks with a suitable word from the box below', paragraph: para, answers: ans, boxOrder: null };
  }
  return { ...spec, mode: 'guided', title: norm(d?.title), instructions: norm(d?.instructions), questions: (d?.questions || []).map(norm).filter(Boolean).slice(0, 6), model: norm(d?.model) };
}

function setProg(states) {
  const names = { composition: 'التعبير', reading: 'القراءة', grammar: 'القواعد', vocab: 'المفردات', spelling: 'الإملاء' };
  $('prog').innerHTML = Object.entries(states).map(([k, s]) => `<span class="${s}">${names[k]} ${s === 'ok' ? '✓' : s === 'err' ? '✗' : '…'}</span>`).join('');
}
const readingWords = (d) => READ_WORDS[d] || 120;
// يولّد الأقسام الخمسة لنموذج واحد (avoid: نصوص النموذج الآخر حتى لا تتكرر)
async function runSections(ex, bp, units, avoid, onProg) {
  const p = ex.meta; const grammarCtx = units.flatMap((u) => u.grammar).join('; ');
  GEN_META = p;
  const cmode = p.tmpl === 'auto' ? (p.cmode === 'wordbox' ? 'wordbox' : 'words') : p.cmode;
  const av = (k) => (avoid && avoid[k] && avoid[k].length ? { avoid: avoid[k] } : {});
  const st = { composition: '', reading: '', grammar: '', vocab: '', spelling: '' }; onProg && onProg(st);
  const jobs = {
    composition: () => callSection('composition', [bp.composition], { mode: cmode, nwords: p.tmpl === 'auto' ? 8 : 0, nblanks: 8, ...av('composition') }, p).then((r) => { ex.composition = normComposition(r.data, bp.composition); }),
    reading: () => callSection('reading', [bp.reading], { words: p.tmpl === 'per' ? Math.min(90, readingWords(p.diff)) : readingWords(p.diff), grammar: grammarCtx, tf9: p.tmpl === 'auto', ...av('reading') }, p).then((r) => { ex.reading = normReading(r.data, bp.reading); }),
    grammar: () => callSection('grammar', bp.grammar, av('grammar'), p).then((r) => checkGrammar(bp.grammar.map((s, i) => normGrammar((r.items || [])[i], s)), p, () => { st.grammar = 'rev'; onProg && onProg(st); })).then((l) => { ex.grammar = l; }),
    vocab: () => callSection('vocab', bp.vocab, av('vocab'), p).then((r) => checkVocab(bp.vocab.map((s, i) => normVocab((r.items || [])[i], s)), p)).then((l) => { ex.vocab = l; }),
    spelling: () => callSection('spelling', bp.spelling, av('spelling'), p).then((r) => { const l = bp.spelling.map((s, i) => normSpell((r.items || [])[i], s)); ex.spelling = p.tmpl === 'auto' ? orthoMix(l, p, units.flatMap((u) => u.vocab)) : l; }),
  };
  if (!bp.composition) { delete jobs.composition; st.composition = 'ok'; }
  for (const [k, ok] of [['reading', bp.reading], ['grammar', bp.grammar.length], ['vocab', bp.vocab.length], ['spelling', bp.spelling.length]]) if (!ok) { delete jobs[k]; st[k] = 'ok'; }
  const errors = [];
  await Promise.all(Object.entries(jobs).map(async ([k, fn]) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try { await fn(); st[k] = 'ok'; onProg && onProg(st); return; } catch (e) { if (attempt === 1) { st[k] = 'err'; onProg && onProg(st); errors.push(e.message); } }
    }
  }));
  GEN_META = null;
  return errors;
}
// اختبار التصحيح الآلي خياراته ثلاثة (A/B/C): يزيل خانة رابعة فارغة إن وُجدت (من مسودات سابقة)
function fixOpts(f) {
  if (!f || f.meta.tmpl !== 'auto') return;
  const fx = (q) => { if (q && Array.isArray(q.options) && q.options.length > 3 && !q.options.slice(3).some((o) => String(o || '').trim()) && q.ans < 3) q.options = q.options.slice(0, 3); };
  [...(f.grammar || []), ...(f.vocab || []), ...((f.reading && f.reading.mcq) || [])].forEach(fx);
}
async function generate() {
  if (prefs().subject === 'math') return mathGenerate();
  if (prefs().subject === 'ar') return arGenerate();
  if (prefs().subject === 'sc') return scGenerate();
  const units = selectedUnits();
  if (!units.length) { toast('اختر وحدة واحدة على الأقل'); return; }
  const p = prefs(); if (p.subject === 'en' && perOf(p) && !wkOf(p) && Math.abs(enPerSum(p) - perTot(p)) > 1e-9) { toast('مجموع الدرجات ' + ARD(enPerSum(p)) + ' وليس ' + ARD(perTot(p)) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  if (!ecOk(p)) { toast('مجموع الدرجات ' + ARD(ecSum()) + ' وليس ' + ARD(EC_TOT) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  savePrefs();
  if (isWSG(p.grade) && (!perOf(p) || wkOf(p))) { // أول وثاني ابتدائي: أوراق عمل لا اختبارات
    p.tmpl = 'pW'; p.period = ''; p.bigHead = false; const ex = wsNew(p, units);
    $('genBtn').disabled = true; GV.ws = true; GV.letters = ['A'];
    gvOpen([null], `${C[p.grade].name} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${units.length} وحدات · ورقة عمل لكل وحدة تركّز على المهارة`, ['wsq', 'wsb']);
    $('gvTitle').textContent = 'نُعدّ ورقة العمل';
    gvProg(0, { wsq: 'run' });
    const rs = await wsFillAI(ex, p); gvProg(0, { wsq: rs.n && rs.fail === rs.n ? 'err' : 'ok', wsb: 'run' });
    await new Promise((r) => setTimeout(r, 300)); gvProg(0, { wsq: rs.n && rs.fail === rs.n ? 'err' : 'ok', wsb: 'ok' });
    $('genBtn').disabled = false;
    FORMS = [ex]; CUR = 0; EXAM = ex; saveDraft(); renderEditor(); formsUI(); showStep(2); histPush(ex); gvFinish(); return;
  }
  if (lwOf(p)) { // ورقة عمل لدرس/وحدة: نبني إعدادات الفتري الخاصة بها دون المساس بمسار الاختبارات
    p.period = '1'; p.tmpl = 'per'; p.bigHead = false; p.pics = false; p.forms = ['A']; p.ep = { rm: 0, rt: 0, g: +p.lwg || 5, v: +p.lwv || 0, s: +p.lws || 0, wr: 1, wg: 1, wv: 1, ws: 1 }; p.ptot = 20; p.phalf = 'q';
    if (!(p.ep.g + p.ep.v + p.ep.s)) { toast('اختر عدد أسئلة واحداً على الأقل'); return; }
    if (!p.time || /^(1\.5 hours|45 minutes)/i.test(p.time)) p.time = '30 minutes';
  }
  if (perOf(p)) { p.tmpl = 'per'; p.bigHead = false; }
  const pe = isPEnT(p.tmpl);
  const bp = pe ? buildBlueprintPE(units, p) : buildBlueprint(units, p);
  const ex = { v: 1, meta: { ...p, units: units.map((u) => u.u), form: 'A' }, grammar: [], vocab: [], spelling: [], reading: null, composition: null, bp };
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], genSub(p, units), pe ? PE_SECS : null);
  await (pe ? runPE : runSections)(ex, bp, units, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await generateForm(letters[i], true, i); // كل الاختبارات المطلوبة دفعة واحدة
  FORMS.forEach(histPush);
  $('genBtn').disabled = false;
  gvFinish();
}
// اختبار آخر (البديل / الدور الثاني / بديله): نفس الوحدات والتوزيع، وأسئلة ونصوص وكلمات مختلفة عن كل الاختبارات الموجودة
async function generateForm(letter, auto, gi = 0) {
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter };
  const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const lc = (x) => String(x || '').toLowerCase();
  if (p.tmpl === 'pW') { const ex = wsNew(p, units); await wsFillAI(ex, p); FORMS = [...others, ex]; sortForms(); setForm(FORMS.indexOf(ex)); if (!auto) histPush(ex); return; }
  const pe = isPEnT(p.tmpl);
  const exclude = others.flatMap((F) => [...F.vocab.map((x) => lc(x.word || x.target)), ...F.vocab.map((x) => lc(x.target)), ...F.spelling.map((x) => lc(x.word)), ...(pe ? peItems(F).map((x) => lc(x.word || x.target)) : [])]).filter(Boolean);
  const bp = pe ? buildBlueprintPE(units, p, exclude) : buildBlueprint(units, p, exclude);
  const avoid = {
    grammar: others.flatMap((F) => F.grammar.map((x) => x.stem || x.sentence)).filter(Boolean),
    vocab: others.flatMap((F) => F.vocab.map((x) => x.stem || x.meaning || '')).filter(Boolean),
    spelling: others.flatMap((F) => F.spelling.map((x) => x.sentence)).filter(Boolean),
    reading: others.flatMap((F) => (F.reading ? [F.reading.title, ...passageParas(F.reading).slice(0, 1)] : [])),
    composition: others.flatMap((F) => (F.composition ? [F.composition.title] : [])),
    prim: others.flatMap((F) => (F.prim ? [...F.prim.qa.map((x) => x.q), ...F.prim.ps.flatMap((x) => x.sents || []), ...F.prim.pf.map((x) => x.s), ...F.prim.opp.map((x) => x.word), ...(F.prim.text ? [F.prim.text.title] : [])] : [])).filter(Boolean),
  };
  const ex = { v: 1, meta: p, grammar: [], vocab: [], spelling: [], reading: null, composition: null, bp };
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], genSub(p, units), pe ? PE_SECS : null); }
  await (pe ? runPE : runSections)(ex, bp, units, avoid, (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { histPush(ex); gvFinish(); }
}
const generateAlt = (auto) => generateForm('B', auto, 1);

async function regen(section, idx) {
  if (isMathF(EXAM)) return mathRegen(section, idx);
  if (isPEnF(EXAM)) return peRegen(section, idx);
  const p = EXAM.meta; const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"], .pc[data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host);
  try {
    const f = section === 'grammar' ? normGrammar : section === 'vocab' ? normVocab : normSpell;
    if (section === 'reading' || section === 'composition') {
      const cur = EXAM[section];
      const spec = cur ? { kind: section, unit: cur.unit, unitTitle: cur.unitTitle, target: cur.target, words: cur.words } : (EXAM.bp || buildBlueprint(units, p))[section];
      const r = await callSection(section, [spec], section === 'reading' ? { words: readingWords(p.diff), grammar: units.flatMap((u) => u.grammar).join('; '), tf9: p.tmpl === 'auto' } : { mode: p.tmpl === 'auto' ? (p.cmode === 'wordbox' ? 'wordbox' : 'words') : p.cmode, nwords: p.tmpl === 'auto' ? 8 : 0, nblanks: 8 }, p);
      EXAM[section] = section === 'reading' ? normReading(r.data, spec) : normComposition(r.data, spec);
    } else if (idx == null) {
      const src = EXAM[section] && EXAM[section].length ? EXAM[section] : (EXAM.bp || buildBlueprint(units, p))[section];
      const specs = src.map(({ kind, unit, unitTitle, target, words }) => ({ kind, unit, unitTitle, target, words }));
      const r = await callSection(section, specs);
      const old = EXAM[section] || [];
      let fresh = specs.map((s, i) => { const n = f((r.items || [])[i], s); if (old[i]?.img && !old[i].lib && s.kind === 'picture') { n.img = old[i].img; n.word = old[i].word; n.lib = false; } return n; });
      if (section === 'grammar') fresh = await checkGrammar(fresh, p); else if (section === 'vocab') fresh = await checkVocab(fresh, p);
      else if (section === 'spelling' && p.tmpl === 'auto') fresh = orthoMix(fresh, p, units.flatMap((u) => u.vocab));
      EXAM[section] = fresh;
    } else {
      const old = EXAM[section][idx];
      const spec = { kind: old.kind, unit: old.unit, unitTitle: old.unitTitle, target: old.target, words: old.words };
      const r = await callSection(section, [spec]);
      let one = [f((r.items || [])[0], spec)];
      if (section === 'grammar') one = await checkGrammar(one, p); else if (section === 'vocab') one = await checkVocab(one, p);
      else if (section === 'spelling' && p.tmpl === 'auto') { // يبقى نوع السؤال كما هو
        const ot = old.ot || 'gap'; const rest = EXAM.spelling.filter((_, k) => k !== idx).map((x) => String(x.word || '').toLowerCase());
        const base = one; let tries = 0;
        if (ot === 'gap') one = [{ ...base[0], ot: 'gap' }];
        else do { one = orthoMix(base, p, units.flatMap((u) => u.vocab).filter((w) => !rest.includes(w.toLowerCase()))); tries++; } while (one[0].ot !== ot && tries < 12);
      }
      EXAM[section][idx] = one[0];
    }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

// ===================== المرحلة ٢: بطاقات التحرير =====================
const inp = (path, val, ph = '', cls = 'en') => `<input type="text" class="${cls}" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
const area = (path, val, rows = 3) => `<textarea class="en" rows="${rows}" data-p="${path}">${esc(val)}</textarea>`;
const tagOf = (it) => it && it.unit ? `<span class="tag" title="${esc(it.target)}"><b>U${it.unit}</b> · ${esc(it.target)}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>` : '<span></span>';
const rbtn = (sec, i) => `<button class="iconbtn" data-regen="${sec}"${i != null ? ` data-i="${i}"` : ''} title="إعادة توليد (استبدال السؤال بآخر)">↻</button>${i != null && qCanEdit(sec) ? `<button class="iconbtn" data-qdel="${sec}" data-i="${i}" title="حذف السؤال"><i class="fas fa-trash"></i></button>` : ''}`;
function optsHTML(path, it, uid) {
  return `<div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="${uid}" data-ans="${path}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><input type="text" data-p="${path}.options.${j}" value="${esc(o)}"></label>`).join('')}</div>`;
}
function secCard(id, title, mark, inner) {
  return `<div class="card" id="sec-${id}"><h2><span>${title}</span><span class="row" style="gap:6px"><span class="mk">${mark} درجات</span>${qCanEdit(id) ? `<button class="btn sec sm" data-qadd="${id}">＋ سؤال</button>` : ''}<button class="btn sec sm" data-regen="${id}">↻ القسم</button></span></h2>${inner}</div>`;
}
const UP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="M21 15l-5-5L5 21"/></svg>';

let ENG_NAV = '';

// ===================== نمط مواضع الإجابة (مع التبسيط) =====================
const PAT_L = { 'أ': 0, 'ا': 0, 'إ': 0, 'آ': 0, 'ب': 1, 'ج': 2, 'د': 3, a: 0, b: 1, c: 2, d: 3, A: 0, B: 1, C: 2, D: 3 };
function patSeq(P) {
  if (!P || !P.m) return null;
  if (P.m === 'abcd') return [0, 1, 2, 3];
  if (P.m === 'a5c') return [0, 0, 0, 0, 0, 2];
  if (P.m === 'custom') { const q = [...String(P.c || '')].filter((ch) => ch in PAT_L).map((ch) => PAT_L[ch]); return q.length ? q : null; }
  return null;
}
const PAT_ALL = /كل\s*(ما|ذلك)|جميع\s*(ما|الإجابات|الاجابات)|لا\s*شيء\s*مما|لا\s*أحد|all of the|none of the|both\b|\band\b\s*[abc]\b/i;
function patOrdered(opts) {
  if (opts.some((o) => PAT_ALL.test(String(o)))) return true;
  const nums = opts.map((o) => { const t = String(o).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return t ? +t[0] : NaN; });
  if (nums.some(isNaN)) return false;
  return nums.every((v, i) => i === 0 || v > nums[i - 1]) || nums.every((v, i) => i === 0 || v < nums[i - 1]);
}
function patCollect(o, out, d = 0) {
  if (!o || typeof o !== 'object' || d > 9) return;
  if (Array.isArray(o)) { o.forEach((x) => patCollect(x, out, d + 1)); return; }
  const key = Array.isArray(o.options) ? 'options' : Array.isArray(o.choices) ? 'choices' : '';
  const ar = key && o[key];
  if (key && ar.length >= 3 && ar.length <= 5 && Number.isInteger(o.ans) && o.ans >= 0 && o.ans < ar.length && ar.every((x) => typeof x === 'string')) { out.push({ o, key }); return; }
  for (const k of Object.keys(o)) { if (k === 'meta' || k === 'bp' || k[0] === '_' || /^(img|pic|g|og)$/.test(k)) continue; patCollect(o[k], out, d + 1); }
}
function patApply(ex, force) {
  if (!ex) return;
  const M = ex.meta || {}; const P = M.simple ? M.pat : null; const seq = patSeq(P);
  const sig = seq ? [P.m, P.c].join('|') : '';
  if (!seq || (!force && ex._pat === sig)) return;
  ex._pat = sig;
  const list = []; patCollect(ex, list);
  list.forEach(({ o, key }, k) => {
    const ar = o[key]; if (o.warn || patOrdered(ar)) return;
    const t = seq[k % seq.length] % ar.length; const a = o.ans; if (a === t) return;
    [ar[a], ar[t]] = [ar[t], ar[a]]; if (Array.isArray(o.og) && o.og.length === ar.length) [o.og[a], o.og[t]] = [o.og[t], o.og[a]];
    o.ans = t;
  });
}
const patAll = (force) => FORMS.forEach((f) => patApply(f, force));
function renderEditor() {
  if (!EXAM) return;
  patApply(EXAM);
  if (isArF(EXAM)) { arEditor(); qTotBanner(); return; }
  if (isScF(EXAM)) { scEditor(); qTotBanner(); return; }
  if (isMathF(EXAM)) { $('secNav').innerHTML = '<button data-go="mcq">الاختيار من متعدد</button>' + ((EXAM.mt || []).length ? '<button data-go="mt">التوصيل</button>' : '') + '<button data-go="tf">صح وخطأ</button><button data-go="essay">المقالي</button><button data-go="coverage">جدول المواصفات</button>'; mathEditor(); qTotBanner(); return; }
  if (isPEnF(EXAM)) return peEditor();
  if (ENG_NAV && $('secNav').innerHTML !== ENG_NAV) $('secNav').innerHTML = ENG_NAV;
  let h = '';
  // التعبير
  const c = EXAM.composition; let ci = '';
  if (!c) ci = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    if (c.mode === 'words') ci = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><label class="f">الموضوع: Write a paragraph about (...)${inp('composition.title', c.title)}</label>
      <label class="f" style="margin-top:6px">الكلمات المساعدة (افصل بينها بفاصلة)<input type="text" class="en" data-words="1" value="${esc((c.words || []).join(', '))}"></label>
      <label class="f" style="margin-top:6px">نموذج إجابة (يظهر في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`;
    else ci = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><div class="two" style="direction:rtl"><label class="f">العنوان${inp('composition.title', c.title)}</label><label class="f">التعليمات${inp('composition.instructions', c.instructions)}</label></div>`;
    if (c.mode === 'words') {}
    else if (c.mode === 'wordbox') ci += `<label class="f" style="margin-top:8px">الفقرة (الفراغ = ____)${area('composition.paragraph', c.paragraph, 4)}</label><div class="sub">كلمات الصندوق (بالترتيب الصحيح)</div><div class="opts">${c.answers.map((a, i) => `<label class="opt"><span class="muted">${i + 1}</span>${inp(`composition.answers.${i}`, a)}</label>`).join('')}</div>`;
    else ci += `<div class="sub">الأسئلة الموجّهة</div>${c.questions.map((q, i) => `<div style="margin-bottom:6px">${inp(`composition.questions.${i}`, q)}</div>`).join('')}<label class="f" style="margin-top:6px">نموذج إجابة (يظهر في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`;
  }
  h += secCard('composition', 'السؤال الأول — التعبير', 8, ci);

  // القراءة
  const r = EXAM.reading; let ri = '';
  if (!r) ri = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    ri = `<div class="row" style="margin-bottom:6px">${tagOf(r)}</div><label class="f">العنوان${inp('reading.title', r.title)}</label><label class="f" style="margin-top:6px">النص (كل سطر هنا = فقرة)${area('reading.passage', r.passage, 8)}</label>
      ${r.mcq.length ? '<div class="sub">أ) اختيار من متعدد — اختر الدائرة عند الإجابة الصحيحة</div>' : ''}
      ${r.mcq.map((q, i) => `<div class="it${q.warn ? ' warn' : ''}">${inp(`reading.mcq.${i}.stem`, q.stem)}${optsHTML(`reading.mcq.${i}`, q, 'rq' + i)}</div>`).join('')}
      <div class="sub">${r.mcq.length ? 'ب) ' : ''}صح أو خطأ</div>
      ${r.tf.map((t, i) => `<div class="it tf">${inp(`reading.tf.${i}.s`, t.s)}<div class="seg" data-tf="${i}"><button class="${t.ans ? 'on' : ''}" data-v="1">T</button><button class="${t.ans ? '' : 'on'}" data-v="0">F</button></div></div>`).join('')}`;
  }
  h += secCard('reading', 'السؤال الثاني — القراءة', 9, ri);

  // القواعد
  let gi = '';
  if (!EXAM.grammar.length) gi = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    gi += `<div class="sub">${isAuto() ? `اختيار من متعدد (${((EXAM.cnt0 && EXAM.cnt0.grammar) || EXAM.grammar.length) === 18 ? '½' : 'درجة'} لكل فقرة)` : 'أ) اختيار من متعدد (½ لكل فقرة)'}</div>`;
    EXAM.grammar.forEach((it, i) => { if (it.kind === 'mcq') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div>${inp(`grammar.${i}.stem`, it.stem)}${optsHTML(`grammar.${i}`, it, 'g' + i)}</div>`; });
    if (EXAM.grammar.some((x) => x.kind === 'do')) gi += '<div class="sub">ب) افعل كما هو مطلوب (درجة لكل فقرة)</div>';
    EXAM.grammar.forEach((it, i) => { if (it.kind === 'do') gi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div><div class="two"><div>${inp(`grammar.${i}.sentence`, it.sentence, 'Sentence')}</div><div>${inp(`grammar.${i}.instruction`, it.instruction, 'Instruction')}</div></div><div style="margin-top:6px"><span class="muted">الإجابة:</span> ${inp(`grammar.${i}.answer`, it.answer)}</div></div>`; });
  }
  h += secCard('grammar', 'السؤال الثالث — القواعد', 9, gi);

  // المفردات
  const V = EXAM.vocab; let vi = '';
  if (!V.length) vi = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else {
    vi += '<div class="sub">أ) اختيار من متعدد</div>';
    V.forEach((it, i) => { if (it.kind === 'mcq') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div>${inp(`vocab.${i}.stem`, it.stem)}${optsHTML(`vocab.${i}`, it, 'v' + i)}</div>`; });
    if (V.some((x) => x.kind === 'match')) vi += '<div class="sub">ب) توصيل الكلمة بمعناها (تُخلط المعاني تلقائياً في الورقة)</div>';
    V.forEach((it, i) => { if (it.kind === 'match') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div><div class="two"><div>${inp(`vocab.${i}.word`, it.word, 'word')}</div><div>${inp(`vocab.${i}.meaning`, it.meaning, 'meaning')}</div></div></div>`; });
    const pics = V.map((x, i) => [x, i]).filter(([x]) => x.kind === 'picture');
    const done = pics.filter(([x]) => x.img).length;
    vi += `<div class="sub">${isAuto() ? 'ب) مطابقة الصورة بالكلمة (A–D)' : 'ج) الصور'} — ارفع صورة لكل كلمة (${done} من ${pics.length})</div><div class="pics">`;
    pics.forEach(([it, i]) => {
      vi += `<div class="pc" data-i="${i}">
        <div class="drop" data-pic="${i}" title="اضغط لاختيار صورة">${it.img ? `<span class="done">${it.lib ? 'من المكتبة' : '✓'}</span><img src="${it.img}" alt="">` : `${UP_SVG}<span class="w">${esc(it.word)}</span><span class="lbl">اضغط لاختيار صورة</span>`}</div>
        <div class="meta"><span class="lbl">الكلمة المطلوبة</span>${inp(`vocab.${i}.word`, it.word, 'word')}
          <div class="row">${it.img ? `<button class="btn sec sm" data-pic="${i}">تغيير</button><button class="btn sec sm" data-delpic="${i}">حذف</button>` : `<button class="btn sm" data-pic="${i}">رفع صورة</button>`}${rbtn('vocab', i)}</div></div></div>`;
    });
    vi += '</div>';
    if (V.some((x) => x.kind === 'odd')) vi += '<div class="sub">د) الكلمة المختلفة — اختر الدائرة عند الكلمة المختلفة</div>';
    V.forEach((it, i) => { if (it.kind === 'odd') vi += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div>${optsHTML(`vocab.${i}`, it, 'o' + i)}</div>`; });
  }
  h += secCard('vocab', 'السؤال الرابع — المفردات', 9, vi);

  // الإملاء
  let si = '';
  if (!EXAM.spelling.length) si = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  else EXAM.spelling.forEach((it, i) => {
    si += `<div class="it${it.warn ? ' warn' : ''}" data-sec="spelling" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('spelling', i)}</div>${it.ot ? `<div class="two"><div class="en" dir="ltr" style="font-weight:600;padding:6px 2px">${esc(ORTHO_STEM[it.ot])}</div><div>${it.ot === 'gap' ? inp(`spelling.${i}.gw`, spellGap(it), 'word with _') : inp(`spelling.${i}.word`, it.word, 'full word')}</div></div>` : `<div class="two"><div>${inp(`spelling.${i}.sentence`, it.sentence, 'sentence with _')}</div><div>${inp(`spelling.${i}.word`, it.word, 'full word')}</div></div>`}
      <div class="opts">${it.choices.map((ch, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="s${i}" data-ans="spelling.${i}" value="${j}"${it.ans === j ? ' checked' : ''}><input type="text" data-p="spelling.${i}.choices.${j}" value="${esc(ch)}"></label>`).join('')}</div></div>`;
  });
  h += secCard('spelling', 'السؤال الخامس — الإملاء', 5, si);

  $('edBody').innerHTML = h;
  renderCoverage(); qTotBanner();
}

// ===================== تقرير الشمول =====================
function renderCoverage() {
  if (isMathF(EXAM)) return mathCoverage();
  const m = EXAM.meta; const units = C[m.grade].units.filter((u) => m.units.includes(u.u));
  const rows = units.map((u) => {
    const g = EXAM.grammar.filter((x) => x.unit === u.u).length;
    const v = EXAM.vocab.filter((x) => x.unit === u.u).length + EXAM.spelling.filter((x) => x.unit === u.u).length;
    const extra = [EXAM.reading?.unit === u.u ? 'قراءة' : '', EXAM.composition?.unit === u.u ? 'تعبير' : ''].filter(Boolean).join('، ');
    return `<tr><td>${u.u}. <span dir="ltr">${esc(u.title)}</span></td><td>${g}</td><td>${v}</td><td>${extra || '—'}</td></tr>`;
  }).join('');
  const covered = new Set(EXAM.grammar.map((x) => x.unit + '|' + x.target));
  let pts = ''; let n = 0; let tot = 0;
  for (const u of units) for (const gpt of u.grammar) { tot++; const ok = covered.has(u.u + '|' + gpt); if (ok) n++; pts += `<li class="${ok ? '' : 'no'}">${ok ? '✓' : '○'} U${u.u}: ${esc(gpt)}</li>`; }
  const warns = document.querySelectorAll('#edBody .warn').length;
  const pics = EXAM.vocab.filter((x) => x.kind === 'picture'); const miss = pics.filter((x) => !x.img).length;
  $('coverage').innerHTML = `<h2>تقرير الشمول</h2>
    <table class="cov"><tr><th>الوحدة</th><th>قواعد</th><th>مفردات</th><th>نص</th></tr>${rows}</table>
    <div class="muted" style="margin-top:8px">نقاط القواعد المغطاة: <b>${n}</b> من ${tot}.</div>
    <ul class="pts">${pts}</ul>
    ${warns ? `<div class="muted" style="color:var(--warn);margin-top:8px">⚠ ${warns} فقرة تحتاج مراجعة (بخلفية برتقالية).</div>` : ''}
    ${miss ? `<div class="muted" style="color:var(--warn);margin-top:4px">🖼 ${miss} صورة لم تُرفع بعد.</div>` : ''}`;
}

// ===================== ربط التحرير بالنموذج =====================
function setPath(path, val) {
  const parts = path.split('.'); let o = EXAM;
  for (let i = 0; i < parts.length - 1; i++) { o = o[isNaN(parts[i]) ? parts[i] : +parts[i]]; if (o == null) return; }
  const last = parts[parts.length - 1]; o[isNaN(last) ? last : +last] = val;
}
function getPath(path) { return path.split('.').reduce((o, k) => (o == null ? o : o[isNaN(k) ? k : +k]), EXAM); }
document.addEventListener('input', (e) => {
  const el = e.target;
  if (EXAM && el.dataset && el.dataset.lines && EXAM.prim && EXAM.prim.text) { EXAM.prim.text.lines = el.value.split('\n').map((x) => x.trim()).filter(Boolean); clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500); return; }
  if (EXAM && el.dataset && el.dataset.words && EXAM.composition) { EXAM.composition.words = el.value.split(/[,،–-]/).map((w) => w.trim()).filter(Boolean); clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500); return; }
  if (!EXAM || !el.dataset || !el.dataset.p) return;
  setPath(el.dataset.p, el.tagName === 'TEXTAREA' ? el.value : el.value.replace(/\s+/g, ' '));
  // إذا عُدّلت كلمة صورة، يتحدث اسمها في المربع فوراً
  const pc = el.closest('.pc');
  if (pc) {
    const it = pc.dataset.path ? getPath(pc.dataset.path) : EXAM.vocab[+pc.dataset.i]; const li = libImg(el.value);
    if (it && (!it.img || it.lib)) {
      const had = !!it.img; it.img = li; it.lib = !!li;
      if (had !== !!li || li) { clearTimeout(document._rp); document._rp = setTimeout(() => { const pos = el.selectionStart; renderEditor(); const ni = document.querySelector(pc.dataset.path ? `.pc[data-path="${pc.dataset.path}"] input[data-p]` : `.pc[data-i="${pc.dataset.i}"] input[data-p]`); if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch {} } }, 400); }
    }
    const w = pc.querySelector('.drop .w'); if (w) w.textContent = el.value;
  }
  clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset && el.dataset.ans && EXAM) {
    const it = getPath(el.dataset.ans); it.ans = +el.value; it.warn = false;
    el.closest('.opts').querySelectorAll('.opt').forEach((o, j) => o.classList.toggle('ok', j === it.ans));
    el.closest('.it')?.classList.remove('warn');
    saveDraft(); renderCoverage();
  }
});
document.addEventListener('click', (e) => {
  const qd = e.target.closest('[data-qdel]'); if (qd) { qDel(qd.dataset.qdel, +qd.dataset.i); return; }
  const qa = e.target.closest('[data-qadd]'); if (qa) { qAdd(qa.dataset.qadd); return; }
  const rg = e.target.closest('[data-regen]');
  if (rg) { regen(rg.dataset.regen, rg.dataset.i != null ? +rg.dataset.i : null); return; }
  const tf = e.target.closest('[data-tf] button');
  if (tf) { const i = +tf.parentElement.dataset.tf; EXAM.reading.tf[i].ans = tf.dataset.v === '1'; tf.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === tf)); saveDraft(); return; }
  const dp = e.target.closest('[data-delpic]');
  if (dp) { const it = picAt(dp.dataset.delpic); it.img = ''; it.lib = false; saveDraft(); renderEditor(); return; }
  const pic = e.target.closest('[data-pic]');
  if (pic) { $('picFile').dataset.i = pic.dataset.pic; $('picFile').value = ''; $('picFile').click(); }
});
// السحب والإفلات على مربع الصورة
document.addEventListener('dragover', (e) => { const d = e.target.closest?.('.drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', (e) => { const d = e.target.closest?.('.drop'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', (e) => {
  const d = e.target.closest?.('.drop'); if (!d) return; e.preventDefault(); d.classList.remove('over');
  const f = e.dataTransfer?.files?.[0]; if (f) setPic(d.dataset.pic, f);
});
$('picFile').addEventListener('change', (e) => { const f = e.target.files?.[0]; if (f) setPic(e.target.dataset.i, f); });
const picAt = (k) => (/^\d+$/.test(String(k)) ? EXAM.vocab[+k] : getPath(String(k)));
async function setPic(i, f) {
  if (!/^image\//.test(f.type)) { toast('اختر ملف صورة'); return; }
  try { const it = picAt(i); it.img = await shrinkImage(f, 500); it.lib = false; saveDraft(); renderEditor(); }
  catch { toast('تعذّر قراءة الصورة'); }
}
function shrinkImage(file, max) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
      const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); };
    img.src = url;
  });
}

// ===================== الورقة (للمعاينة والتصدير) =====================
function ensureOrders() {
  if (isMathF(EXAM)) return;
  const c = EXAM.composition;
  if (c && c.mode === 'wordbox' && (!c.boxOrder || c.boxOrder.length !== c.answers.length)) c.boxOrder = shuffle(c.answers.map((_, i) => i));
  const mt = EXAM.vocab.filter((x) => x.kind === 'match');
  if (!EXAM.matchOrder || EXAM.matchOrder.length !== mt.length) EXAM.matchOrder = shuffle(mt.map((_, k) => k));
  const pics = EXAM.vocab.filter((x) => x.kind === 'picture');
  // ترتيب مطابقة الصور: عشوائي، أو تصاعدي (١=A…)، أو تنازلي (١ تقابل آخر حرف … والأخيرة A) — ضمن وضع التبسيط
  const pm = EXAM.meta && EXAM.meta.simple && EXAM.meta.pat ? EXAM.meta.pat.p || '' : '';
  const ordd = pics.map((_, k) => k);
  if (pm === 'asc' || pm === 'desc') { if (EXAM._picPm !== pm || !EXAM.picBox || EXAM.picBox.length !== pics.length) EXAM.picBox = pm === 'asc' ? ordd : ordd.reverse(); }
  else if (EXAM._picPm === 'asc' || EXAM._picPm === 'desc' || !EXAM.picBox || EXAM.picBox.length !== pics.length) EXAM.picBox = shuffle(ordd);
  EXAM._picPm = pm;
}
// ===================== الورقة =====================
// paperBody(ka): ورقة الأسئلة؛ ka=true تعني نسخة نموذج الإجابة: الأسئلة كاملة والإجابات بالأحمر.
// قواعد الصفحات: كل فقرة (السؤال مع خياراته) وحدة واحدة .pi / table.at، وكل عنوان يُربط بأول فقرة بعده داخل .keep،
// وأسئلة التوصيل والصور والصح/الخطأ كتلة واحدة لا تنقسم.
const LT = 'ABCD';
const RED = 'C00000';
const AR_INFO = { name: 'اسم الطالب', cls: 'الفصل', seat: 'رقم الجلوس' };
const art = (t) => `<span class="art">${t}</span>`; // نص عربي يُرسم صورةً في PDF (مكتبة PDF تخلط ترتيب الكلمات العربية)
function passageParas(r) {
  const s = String(r.passage || '');
  if (r.numbered) return [s.split(/\n+/).map((x) => x.trim()).filter(Boolean).join(' ')]; // اختبارات قديمة بأسطر مرقّمة
  return s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
}
function passageHTML(r) { return `<div class="passage">${passageParas(r).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`; }
const frac = (mark) => `<span class="frac"><span class="fn"></span><span class="fd">${mark}</span></span>`;
const keyBanner = () => `<div class="keyban">Answer Key${showForm(EXAM.meta) ? ' — ' + FORM_EN[fLetter(EXAM)] : ''} — <span class="art red">نموذج الإجابة</span></div>`;
// «Best wishes» واسم المعلم: أسفل آخر صفحة من ورقة الأسئلة، في المنتصف تماماً
const endSig = (m) => `<div class="endsig">Best wishes${m.teacher ? '<br>' + esc(m.teacher) : ''}</div>`; // يأتي أول عنصر في صفحة نموذج الإجابة
function formLine(m) { return showForm(m) ? `<br><b>${FORM_EN[m.form || 'A']}</b>` : ''; }

function withForm(f, fn) { const prev = EXAM; EXAM = f; try { ensureOrders(); return fn(); } finally { EXAM = prev; } }
const bodyOf = (ka) => gz(isMathF(EXAM) ? mathBody(ka) : isPEnF(EXAM) ? primEnBody(ka) : isAuto() ? autoBody(ka) : ministryBody(ka));
// النموذج المعروض (المعاينة والنسخ)
function paperHTML(withKey) {
  ensureOrders();
  return bodyOf(false) + (withKey ? `<div class="pbreak keypage">${bodyOf(true)}</div>` : '');
}
// ما سيُنزَّل: النماذج المختارة ثم إجاباتها — كل جزء يبدأ بصفحة جديدة ولا يتداخل مع غيره
function exportForms() {
  patAll();
  if (FORMS.length < 2) return [EXAM];
  const out = FORMS.filter((f) => PICK[fLetter(f)] !== false);
  return out.length ? out : [EXAM];
}
function exportParts() {
  const forms = exportForms(); const parts = [];
  forms.forEach((f) => parts.push({ f, ka: false }));
  if ($('withKey').checked) forms.forEach((f) => parts.push({ f, ka: true }));
  return parts;
}
function exportHTML() {
  return exportParts().map((pt, i) => { const b = withForm(pt.f, () => bodyOf(pt.ka)); return i ? `<div class="pbreak keypage">${b}</div>` : b; }).join('');
}

function ministryBody(ka) {
  const m = EXAM.meta; const book = C[m.grade];
  const termTxt = m.term === '2' ? 'Second' : 'First'; const PER = perOf(m);
  const A = (t) => (ka ? `<span class="ka">${t}</span>` : t);
  let h = ka ? keyBanner() : '';
  h += `<div class="ph">
    <div>Kingdom of Saudi Arabia<br>Ministry of Education${m.directorate ? '<br>' + esc(m.directorate) : ''}<br>${esc(m.school || schoolDef(m))}</div>
    <div><img class="logo" src="${LOGO}" alt="" style="height:44px;margin-bottom:3px"><table class="marks"><tr><td>Q.</td>${PER ? EN_PK(m).map((x, i) => `<td>Q${i + 1}</td>`).join('') : '<td>Q1</td><td>Q2</td><td>Q3</td><td>Q4</td><td>Q5</td>'}<td>Total</td></tr><tr><td>Mark</td>${PER ? EN_PK(m).map((x) => `<td>${x}</td>`).join('') + `<td><b>${perTot(m)}</b></td></tr>` + '<tr><td>Student</td>' + EN_PK(m).map(() => '<td></td>').join('') + '<td></td></tr>' : '<td>8</td><td>9</td><td>9</td><td>9</td><td>5</td><td><b>40</b></td></tr><tr><td>Student</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>'}</table></div>
    <div class="r">${esc(book.name)} – English Language<br>${GRADE_EN[m.grade]}<br>${termTxt} Term ${PER ? perEn(m) : 'Final Exam'} ${esc(m.year || '')}<br>Time: ${esc(m.time || '')}${formLine(m)}</div>
  </div>
  <div class="sname" dir="rtl"><span class="af" style="flex:1">${art(AR_INFO.name + ':')} <span class="dl">……………………………………………</span></span><span class="af">${art(AR_INFO.cls + ':')} <span class="dl">………………</span></span><span class="af">${art(AR_INFO.seat + ':')} <span class="dl">………………</span></span></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  const qh = (n, name, mark) => `<div class="qhead"><b>Q${n} / ${name}</b>${frac(mark)}</div>`;
  const EP = PER ? enPer(m) : null; const QI = (i) => (PER ? EP.pres.slice(0, i).filter(Boolean).length + 1 : i + 2); const EPK = (i) => (PER ? String(EP.mk[i]) : 9);
  const opt = (it, j, o) => (it.ans === j ? A(o) : o);

  // Q1
  const c = EXAM.composition;
  if (!PER) {
  h += `<div class="q"><div class="keep">${qh(1, 'Composition', 8)}`;
  if (c) {
    if (c.mode === 'wordbox') {
      let k = 0; const para = esc(c.paragraph).replace(/_{2,}/g, () => (ka ? `<u>${A(esc(c.answers[k++] || ''))}</u>` : '__________'));
      h += `<div class="qtitle">${esc(c.title)}</div><div class="s-sub">${esc(c.instructions)}</div><div class="box">${c.boxOrder.map((i) => esc(c.answers[i])).join(' &nbsp;–&nbsp; ')}</div><div style="line-height:2">${para}</div>`;
    } else {
      h += `<div class="qtitle">${esc(c.title)}</div><div class="s-sub">${esc(c.instructions || 'Write a paragraph answering the following questions:')}</div><ol style="margin:2px 0 6px 22px;padding:0">${c.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>`;
      h += ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div><div class="k">${A('Marking: vocabulary &amp; language accuracy (3) · punctuation (1) · coherence &amp; sequence of ideas (2) · relevance to the topic (2).')}</div>` : '<div class="dots"></div>'.repeat(8);
    }
  }
  h += '</div></div>';
  }

  // Q2
  const r = EXAM.reading; const _h1 = h;
  h += `<div class="q"><div class="keep">${qh(QI(0), 'Reading Comprehension', EPK(0))}`;
  if (r) {
    h += `<div class="qtitle">${esc(r.title)}</div>${passageHTML(r)}</div>`;
    const mi = (q, i) => `<div class="pi">${i + 1}. ${esc(q.stem)}<div class="popts">${q.options.map((o, j) => `${L[j]}) ${opt(q, j, esc(o))}`).join(' &nbsp;&nbsp; ')}</div></div>`;
    h += `<div class="keep"><div class="s-sub">A- Choose the correct answer:</div>${r.mcq[0] ? mi(r.mcq[0], 0) : ''}</div>`;
    r.mcq.slice(1).forEach((q, i) => { h += mi(q, i + 1); });
    h += !r.tf.length ? '' : `<div class="keep"><div class="s-sub">B- Write (T) for true or (F) for false:</div>${r.tf.map((t, i) => `<div class="pi">${i + 1}. ${esc(t.s)} &nbsp; (&nbsp;${ka ? A(t.ans ? 'T' : 'F') : '&nbsp;&nbsp;&nbsp;'}&nbsp;)</div>`).join('')}</div>`;
  } else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[0]) h = _h1;

  // Q3
  const gm = EXAM.grammar.filter((x) => x.kind === 'mcq'); const gd = EXAM.grammar.filter((x) => x.kind === 'do');
  const gi = (it, n) => `<div class="pi">${n + 1}. ${esc(it.stem)} (${it.options.map((o, j) => opt(it, j, esc(o))).join(' – ')})</div>`;
  const di = (it, n) => `<div class="pi">${n + 1}. ${esc(it.sentence)} &nbsp; (${esc(it.instruction)})${ka ? `<div class="kline">${A(esc(it.answer))}</div>` : '<div class="dots"></div>'}</div>`;
  const _h2 = h;
  h += `<div class="q"><div class="keep">${qh(QI(1), 'Grammar', EPK(1))}`;
  if (EXAM.grammar.length) {
    h += `<div class="s-sub">A- Choose the correct answer:</div>${gm[0] ? gi(gm[0], 0) : ''}</div>`;
    gm.slice(1).forEach((it, n) => { h += gi(it, n + 1); });
    if (gd.length) { h += `<div class="keep"><div class="s-sub">B- Do as shown between brackets:</div>${di(gd[0], 0)}</div>`; gd.slice(1).forEach((it, n) => { h += di(it, n + 1); }); }
  } else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[1]) h = _h2;

  // Q4
  const V = EXAM.vocab;
  const _h3 = h;
  h += `<div class="q"><div class="keep">${qh(QI(2), 'Vocabulary', EPK(2))}`;
  if (V.length) {
    const vm = V.filter((x) => x.kind === 'mcq'); const vi = (it, n) => `<div class="pi">${n + 1}. ${esc(it.stem)} &nbsp; (${it.options.map((o, j) => opt(it, j, esc(o))).join(' – ')})</div>`;
    const nm = !V.some((x) => x.kind === 'mcq'); // فتري الصفين الأول والثاني: صور فقط، فتصير الأحرف متسلسلة من A
    h += vm[0] || !nm ? `<div class="s-sub">A- Choose the correct answer:</div>${vm[0] ? vi(vm[0], 0) : ''}</div>` : '</div>';
    vm.slice(1).forEach((it, n) => { h += vi(it, n + 1); });
    const mt = V.filter((x) => x.kind === 'match');
    if (mt.length) {
      h += '<div class="keep"><div class="s-sub">B- Match the word with its meaning:</div><div class="match">';
      mt.forEach((it, n) => { const src = EXAM.matchOrder[n]; h += `<div>${n + 1}. ${esc(it.word)}</div><div>(&nbsp;${ka ? A(String(src + 1)) : '&nbsp;&nbsp;&nbsp;'}&nbsp;) ${esc(mt[src].meaning)}</div>`; });
      h += '</div></div>';
    }
    const pics = V.filter((x) => x.kind === 'picture');
    if (pics.length) {
      h += `<div class="keep"><div class="s-sub">${nm ? 'A' : mt.length ? 'C' : 'B'}- Write the correct word under each picture:</div><div class="box">${EXAM.picBox.map((k) => esc(pics[k].word)).join(' &nbsp;–&nbsp; ')}</div><div class="ppics">`;
      pics.forEach((it) => { h += `<div class="ppic"><div class="frame">${it.img ? `<img src="${it.img}" alt="">` : ''}</div>${ka ? `<div class="kline" style="text-align:center">${A(esc(it.word))}</div>` : '<div class="dots"></div>'}</div>`; });
      h += '</div></div>';
    }
    const od = V.filter((x) => x.kind === 'odd');
    if (od.length) {
      const oi = (it, n) => `<div class="pi">${n + 1}. ${it.options.map((o, j) => opt(it, j, esc(o))).join(' – ')}</div>`;
      h += `<div class="keep"><div class="s-sub">D- Circle the odd word:</div>${oi(od[0], 0)}</div>`; od.slice(1).forEach((it, n) => { h += oi(it, n + 1); });
    }
  } else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[2]) h = _h3;

  // Q5
  const spPic = PER && (m.grade === 'wc1' || m.grade === 'wc2'); // الأول والثاني: صورة الكلمة بجانب السؤال: صورة الكلمة بجانب السؤال
  const si = (it, i) => { const t = `${i + 1}. ${esc(it.sentence)} &nbsp; (${it.choices.map((x, j) => opt(it, j, esc(x))).join(' – ')})`; const im = spPic ? libImg(it.word) : ''; return im ? `<div class="pi" style="display:flex;align-items:center;gap:12px;margin:5px 0"><span style="flex:1">${t}</span><span style="width:78px;height:62px;border:1px solid #333;display:flex;align-items:center;justify-content:center;flex:none"><img src="${im}" alt="" style="max-width:72px;max-height:56px"></span></div>` : `<div class="pi">${t}</div>`; };
  const _h4 = h;
  h += `<div class="q"><div class="keep">${qh(PER ? QI(3) : 5, 'Orthography', PER ? EP.mk[3] : 5)}`;
  if (EXAM.spelling.length) { h += `<div class="s-sub">Choose the missing letter:</div>${si(EXAM.spelling[0], 0)}</div>`; EXAM.spelling.slice(1).forEach((it, i) => { h += si(it, i + 1); }); }
  else h += '</div>';
  h += '</div>';
  if (PER && !EP.pres[3]) h = _h4;
  if (!ka) h += endSig(m);
  return h;
}

// ===================== قالب التصحيح الآلي =====================
// ===================== قالب التصحيح الآلي (وفق نموذج المعلم) =====================
// الترتيب: Grammar (9) · Orthography (5) · Vocabulary صور (9) · Reading صح/خطأ (9) · Writing (8) = 40
const LA = 'ABC';
const L9 = 'ABCDEFGHI';
const ORD = (n) => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const GRADE_N = { sg1: 1, sg2: 2, sg3: 3 };
const schoolDef = (m) => (C[m.grade] && C[m.grade].primary ? 'Primary School' : 'Intermediate School');
const SEC_COL = { Grammar: '#0e7c7b', Orthography: '#1f1fd1', Vocabulary: '#0a6a0a', Reading: '#e10000', Writing: '#7d8f1b' };
function autoYear(m) { const y = String(m.year || '').trim(); return /^14\d\d$/.test(y) ? `${y}-${+y + 579}` : y; }
function autoHeadLines(m) {
  const book = C[m.grade];
  return [`${book.name} - English Language`, `${C[m.grade].primary ? GRADE_EN[m.grade] : ORD(GRADE_N[m.grade] || 1) + ' Intermediate Grade'} ${ORD(+m.term || 1)} term`, `${{ A: 'Final Exam', B: 'Alternative questions', C: 'Second Round Exam', D: 'Second Round – Alt.' }[m.form || 'A']} ${autoYear(m)}`, `Time: ${m.time || ''}`];
}
// فراغ كلمة الإملاء: من الكلمة المحفوظة، أو من الجملة (اختبارات قديمة)
function spellGap(q) {
  if (q.gw) return q.gw;
  const t = String(q.sentence || '').split(/\s+/).find((x) => /_/.test(x));
  return t ? t.replace(/[^A-Za-z_'-]/g, '') : '';
}
function autoParts() {
  const V = EXAM.vocab; const pics = V.filter((x) => x.kind === 'picture');
  return { gm: EXAM.grammar.filter((x) => x.kind === 'mcq'), vm: V.filter((x) => x.kind === 'mcq'), pics, r: EXAM.reading, c: EXAM.composition, sp: EXAM.spelling };
}
const autoMk = () => { const { gm, vm, pics, r } = autoParts(); const cu = EXAM.bp && EXAM.bp.custom; const wt = (EXAM.bp && EXAM.bp.wt) || { g: 1, s: 1, v: 1, r: 1 }; return cu ? { g: gm.length * wt.g, s: EXAM.spelling.length * wt.s, v: (vm.length + pics.length) * wt.v, r: (r ? r.tf.length + r.mcq.length : 0) * wt.r, w: 8 } : { g: 9, s: 5, v: 9, r: 9, w: 8 }; };
function autoMarks() { const g = EXAM.grammar.length; return { gEach: g > 9 ? '½' : '1' }; }
function autoKeyRows() {
  const { gm, vm, pics, r, sp } = autoParts(); const rows = [];
  if (gm.length) rows.push(['Grammar', gm.map((q) => LA[q.ans] || '')]);
  if (sp.length) rows.push(['Orthography', sp.map((q) => LA[q.ans] || ''), gm.length]);
  if (vm.length) rows.push(['Vocabulary (choose)', vm.map((q) => LA[q.ans] || '')]);
  if (pics.length) rows.push(['Vocabulary (pictures)', pics.map((_, k) => L9[EXAM.picBox.indexOf(k)])]);
  if (r && r.mcq.length) rows.push(['Reading (choose)', r.mcq.map((q) => LA[q.ans] || '')]);
  if (r && r.tf.length) rows.push(['Reading (T/F)', r.tf.map((t) => (t.ans ? 'T' : 'F'))]);
  return rows;
}
const AUTO_TXT = {
  g: 'Choose the correct answer.',
  v: 'Look at the pictures and match each one with the correct word.',
  r: 'Read the passage, then choose T for True and F for False.',
  w: 'Write a coherent paragraph of 3-5 sentences using 8 words from the following list:',
  wb: 'Complete the paragraph with a suitable word from the box below.',
};
// الكليشة الكبيرة: رأس عربي (الوزارة والإدارة والمدرسة · الشعار · بيانات الاختبار) وجدول درجات لكل سؤال وتعليمات
const AR_GRADE_EN = { sg1: 'الأول المتوسط', sg2: 'الثاني المتوسط', sg3: 'الثالث المتوسط' };
const BIG_TIPS = ['استفتح بالبسملة والدعاء بالتيسير والتوفيق من الله.', 'ثق بنفسك وعقلك وأنك قادر على الحل.', 'الكتابة بالقلم الأزرق في ورقة الإجابة.'];
function bigInfo(m) {
  const y = String(m.year || '').trim(); const t = String(m.time || '').trim();
  const time = /[؀-ۿ]/.test(t) ? t : /^2(\.0)?\s*h/i.test(t) ? 'ساعتان' : /^1\.5\s*h/i.test(t) ? 'ساعة ونصف' : /^1(\.0)?\s*h/i.test(t) ? 'ساعة' : /^2\.5\s*h/i.test(t) ? 'ساعتان ونصف' : t;
  return {
    dir: dirPhrase(dirCity(m.directorate), 'math') || 'إدارة التعليم في ....................', school: m.school || 'مدرسة ....................',
    grade: AR_GRADE_EN[m.grade] || '', time, date: `/ / ${ARD(y)}هـ`,
    title: `أسئلة اختبار الفصل الدراسي ${+m.term === 2 ? 'الثاني' : 'الأول'} (${roundAr(m)}${isAltM(m) ? ' — البديل' : ''}) لعام ${/^14\d\d$/.test(y) ? ARD(`${+y - 1}/${y}`) : ARD(y)}هـ`,
    qs: ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'].slice(0, (EXAM && EXAM.bp && EXAM.bp.custom ? [EXAM.grammar.length, EXAM.spelling.length, EXAM.vocab.length, EXAM.reading, EXAM.composition].filter(Boolean).length : 0) || 5), np: ((n) => (n ? ARD(n) : ''))(bigPages()),
  };
}
// عدد صفحات الأسئلة (بلا نموذج الإجابة): تُرتَّب الورقة في عنصر مخفي بمقاس الصفحة نفسه ثم تُعدّ صفحاتها
let BIG_BUSY = false; const BIG_NP = new Map();
function bigPages() {
  if (BIG_BUSY || !EXAM || typeof document === 'undefined') return 0;
  const sig = JSON.stringify([EXAM.grammar, EXAM.vocab, EXAM.spelling, EXAM.reading, EXAM.composition, EXAM.picBox, EXAM.meta], (k, v) => (k === 'img' ? (v ? String(v).length : 0) : v));
  let h = 0; for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
  if (BIG_NP.has(h)) return BIG_NP.get(h);
  BIG_BUSY = true; let n = 0;
  try {
    const g = pvGeom(); const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = g.iw + 'px';
    meas.innerHTML = `<div class="sheet exp auto" dir="ltr">${paperHTML(false)}</div>`; document.body.appendChild(meas);
    paginate(meas, g.pageH); n = Math.max(1, Math.ceil((meas.scrollHeight - 24) / g.pageH)); meas.remove();
  } catch (e) { console.error(e); } finally { BIG_BUSY = false; }
  if (n) BIG_NP.set(h, n); return n;
}
function autoBigHeadHTML(m) {
  const I = bigInfo(m); const A = (t) => art(esc(t));
  return `<div class="bh" dir="rtl"><table class="bht"><tr>
    <td class="bh1">${A('المملكة العربية السعودية')}<br>${A('وزارة التعليم')}<br>${A(I.dir)}<br>${A(I.school)}</td>
    <td class="bh2"><img src="${LOGO}" alt=""><div class="bhf"><span></span><span>40</span></div></td>
    <td class="bh3"><table class="bhi">${[['الصف الدراسي', I.grade], ['المادة', 'اللغة الإنجليزية'], ['عدد صفحات الأسئلة', I.np], ['زمن الاختبار', I.time], ['التاريخ', I.date]].map(([a, b]) => `<tr><th>${A(a)}</th><td>${b ? A(b) : ''}</td></tr>`).join('')}</table></td></tr></table>
    <div class="bh4"><div class="bht2">${A(I.title)}</div></div>
    <table class="bhg"><tr><th colspan="2">${A('اسم الطالب')}</th><td colspan="5"></td></tr>
    <tr><th rowspan="2" style="width:13%">${A('الأسئلة')}</th><th colspan="2">${A('الدرجة')}</th><th rowspan="2" style="width:19%">${A('المعلم المصحح وتوقيعه')}</th><th rowspan="2" style="width:16%">${A('المراجع وتوقيعه')}</th><td rowspan="8" class="tips">${BIG_TIPS.map((t) => `<div class="tip"><span>•</span>${A(t)}</div>`).join('')}</td></tr>
    <tr><th style="width:9%">${A('رقمًا')}</th><th style="width:11%">${A('كتابة')}</th></tr>
    ${[...I.qs, 'المجموع'].map((q) => `<tr><th>${A(q)}</th><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`;
}
function autoBody(ka) {
  const m = EXAM.meta; const MK = autoMk(); let qn = 0; const QN = (x = '.') => (++qn) + x;
  const { gm, vm, pics, r, c, sp } = autoParts();
  const A = (t) => (ka ? `<span class="ka">${t}</span>` : t);
  const cell = (ok, html, cls = '') => `<td class="${cls}${ok && ka ? ' kc' : ''}">${ok && ka ? A(html) : html}</td>`;
  const mcq = (n, stem, q) => `<table class="xq"><tr><td class="st" colspan="${q.options.length}">${n}. ${stem}</td></tr><tr class="o">${q.options.map((x, j) => cell(q.ans === j, `<b>${LA[j]})</b>${esc(x)}`)).join('')}</tr></table>`;
  const head = (name, n, title, mark) => `<div class="ash xash"><span class="xsec" style="background:${SEC_COL[name]}">${name}</span>${frac(mark)}</div><div class="xqt">${n} ${title}</div>`;
  let h = ka ? keyBanner() : '';
  const hl = autoHeadLines(m);
  if (m.bigHead) h += autoBigHeadHTML(m); else h += `<div class="xh">
    <div class="xb1">Kingdom of Saudi Arabia Ministry of Education${m.directorate ? ', ' + esc(m.directorate) : ''}<br>${esc(m.school || schoolDef(m))}</div>
    <img class="logo" src="${LOGO}" alt="">
    <div class="xb2">${hl.map(esc).join('<br>')}</div>
  </div>
  <div class="xm"><div class="xl">Written Exam<br>40</div><div class="xl">Written</div><div class="xl">${art('المصحح')}</div><div class="xl">${art('المراجع')}</div><div class="xe"></div><div class="xe"></div><div class="xe"></div><div class="xe"></div></div>
  <div class="xn"><div class="xf"></div><div class="xnl">${art('رقم الجلوس')}</div><div class="xf"></div><div class="xnl">${art('اسم الطالب')}</div></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  let n = 0;
  if (gm.length) {
    h += `<div class="keep">${head('Grammar', QN(), AUTO_TXT.g, MK.g)}${mcq(++n, esc(gm[0].stem), gm[0])}</div>`;
    gm.slice(1).forEach((q) => { h += mcq(++n, esc(q.stem), q); });
  }
  if (sp.length) {
    const sq = (q) => mcq(++n, esc(orthoStem(q)), { options: q.choices, ans: q.ans });
    h += `<div class="keep">${head('Orthography', QN(), AUTO_TXT.g, MK.s)}${sq(sp[0])}</div>`;
    sp.slice(1).forEach((q) => { h += sq(q); });
  }
  if (vm.length || pics.length) {
    h += `<div class="keep">${head('Vocabulary', QN(), AUTO_TXT.v, MK.v)}`;
    if (vm.length) { h += mcq(1, esc(vm[0].stem), vm[0]); h += '</div>'; vm.slice(1).forEach((q, i) => { h += mcq(i + 2, esc(q.stem), q); }); h += '<div class="keep">'; }
    if (pics.length) {
      h += `<table class="xv"><colgroup><col style="width:6%"><col style="width:17%"><col style="width:10%"><col style="width:16%"><col style="width:6%"><col style="width:8%"><col></colgroup><tr><th colspan="4">Pictures</th><th class="g"></th><th colspan="2">Words</th></tr>`;
      pics.forEach((it, k) => {
        h += `<tr><td class="n">${k + 1}.</td><td class="vi">${it.img ? `<img src="${it.img}" alt="">` : ''}</td><td class="a">Answer:</td><td class="bl"><span>${ka ? A(L9[EXAM.picBox.indexOf(k)]) : ''}</span></td><td class="g"></td><td class="L">(${L9[k]})</td><td>${esc(pics[EXAM.picBox[k]].word)}</td></tr>`;
      });
      h += '</table>';
    }
    h += '</div>';
  }
  if (r) {
    h += `<div class="keep">${head('Reading', QN(), AUTO_TXT.r, MK.r)}<div class="xp">${passageParas(r).map((p) => `<p>${esc(p)}</p>`).join('')}</div>`;
    if (r.mcq.length) { h += '</div>'; r.mcq.forEach((q, i) => { h += mcq(i + 1, esc(q.stem), q); }); h += '<div class="keep">'; }
    const bx = (ok, t) => cell(ok, `<i>${ok && ka ? '✓' : ''}</i>${t}`, 'c');
    if (r.tf.length) h += `<table class="xr"><colgroup><col><col style="width:13%"><col style="width:13%"></colgroup>${r.tf.map((t, i) => `<tr><td>${i + 1}. ${esc(t.s)}</td>${bx(t.ans, 'True')}${bx(!t.ans, 'False')}</tr>`).join('')}</table>`;
    h += '</div>';
  }
  if (c && c.mode === 'wordbox') {
    const bo = c.boxOrder && c.boxOrder.length === c.answers.length ? c.boxOrder : c.answers.map((_, i) => i); let k = 0;
    const para = esc(c.paragraph || '').replace(/_{2,}/g, () => (ka ? `<u>${A(esc(c.answers[k++] || ''))}</u>` : '__________'));
    h += `<div class="keep"><hr class="xhr">${head('Writing', QN('-'), AUTO_TXT.wb, MK.w)}<div class="xwt">${esc(c.title || '')}</div><div class="box">${bo.map((i) => esc(c.answers[i])).join(' &nbsp;–&nbsp; ')}</div><div class="xwp">${para}</div></div>`;
  } else if (c) {
    h += `<div class="keep"><hr class="xhr">${head('Writing', QN('-'), AUTO_TXT.w, MK.w)}<div class="xwl">(${(c.words || []).map(esc).join(' – ')})</div>`;
    h += ka ? `<div class="kmodel">${A(esc(c.model || ''))}</div><div class="k">${A('Marking: vocabulary &amp; language accuracy (3) · punctuation (1) · coherence &amp; sequence of ideas (2) · relevance to the topic (2).')}</div>` : '<div class="xdl"></div>'.repeat(5);
    h += '</div>';
  }
  if (!ka) h += `<div class="endsig xsig">My best wishes${m.teacher ? `<br>Teacher ${esc(m.teacher)}` : ''}</div>`;
  if (ka) {
    h += '<div style="margin-top:10px">';
    autoKeyRows().forEach(([title, letters, off], qi) => { h += `<div class="keep">${qi ? '' : '<div class="s-sub">Quick key (for the auto-correction system):</div>'}<div class="k"><b>${esc(title)}</b></div><table class="ak"><tr>${letters.map((_, i) => `<td>${i + 1 + (off || 0)}</td>`).join('')}</tr><tr>${letters.map((l) => `<td>${A(l)}</td>`).join('')}</tr></table></div>`; });
    h += '</div>';
  }
  return h;
}


// ===================== Word =====================
// ----- صور بالأبيض والأسود للطباعة: تدرج رمادي مع رفع التباين (يشمل المعاينة وPDF وWord) -----
const BW_K = 'enjaz_bw'; const LN_K = 'enjaz_ln'; const BWC = new Map();
const lnOn = () => { try { return bwOn() && localStorage.getItem(LN_K) === '1'; } catch { return false; } };
// تحويل صورة إلى رسم خطي بسيط: تنعيم ← حواف (سوبل على القنوات) ← عتبتان مع ربط ← حذف البقع الصغيرة ← تثخين
function laRun(im, opt) {
  opt = Object.assign({ maxW: 640, detail: 0.5, thick: 1 }, opt || {});
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; const sc = Math.min(1, opt.maxW / iw); const w = Math.max(8, Math.round(iw * sc)); const h = Math.max(8, Math.round(ih * sc));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
  const src = cx.getImageData(0, 0, w, h).data; const n = w * h;
  // قنوات R,G,B,L مُنعَّمة بتمويه صندوقي مرتين (≈ غاوسي)
  const ch = [0, 1, 2].map((c) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = src[i * 4 + c]; return a; });
  const blur = (a, r) => { const t = new Float32Array(n), o = new Float32Array(n); const k = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[y * w + x] = s / k; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return o; };
  const sm = ch.map((a) => blur(blur(a, 1), 1));
  const mag = new Float32Array(n); const GX = new Float32Array(n), GY = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let m = 0; const i = y * w + x;
    for (let c = 0; c < 3; c++) { const a = sm[c]; const gx = -a[i - w - 1] + a[i - w + 1] - 2 * a[i - 1] + 2 * a[i + 1] - a[i + w - 1] + a[i + w + 1]; const gy = -a[i - w - 1] - 2 * a[i - w] - a[i - w + 1] + a[i + w - 1] + 2 * a[i + w] + a[i + w + 1]; const g = Math.hypot(gx, gy); if (g > m) { m = g; GX[i] = gx; GY[i] = gy; } }
    mag[i] = m; }
  // إبقاء قمم الحواف فقط (خط رفيع نظيف)
  const nm = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; const m = mag[i]; if (!m) continue; const ax = Math.abs(GX[i]), ay = Math.abs(GY[i]); let a, b;
    if (ay <= ax * 0.4142) { a = mag[i - 1]; b = mag[i + 1]; } else if (ay >= ax * 2.4142) { a = mag[i - w]; b = mag[i + w]; } else if (GX[i] * GY[i] > 0) { a = mag[i - w - 1]; b = mag[i + w + 1]; } else { a = mag[i - w + 1]; b = mag[i + w - 1]; }
    if (m >= a && m >= b) nm[i] = m; }
  mag.set(nm);
  // تطبيع بالمئين ٩٨
  const nz = Float32Array.from(mag).filter((v) => v > 0).sort(); const p98 = nz[Math.floor(nz.length * 0.95)] || 1;
  const hi = p98 * (0.55 - 0.35 * opt.detail), lo = hi * 0.4; // detail أعلى ← عتبة أقل ← تفاصيل أكثر
  const st = new Uint8Array(n); const stack = [];
  for (let i = 0; i < n; i++) if (mag[i] >= hi) { st[i] = 2; stack.push(i); }
  while (stack.length) { const i = stack.pop(); const x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (!st[j] && mag[j] >= lo) { st[j] = 2; stack.push(j); } } }
  // حذف المكوّنات الصغيرة (بقع)
  const minSz = Math.round(n * (0.0009 - 0.0006 * opt.detail)); const lab = new Int32Array(n); let L = 0; const keep = new Uint8Array(n);
  for (let s0 = 0; s0 < n; s0++) { if (st[s0] !== 2 || lab[s0]) continue; L++; const comp = [s0]; lab[s0] = L; for (let k = 0; k < comp.length; k++) { const i = comp[k]; const x = i % w, y = (i / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (st[j] === 2 && !lab[j]) { lab[j] = L; comp.push(j); } } } if (comp.length >= minSz) for (const i of comp) keep[i] = 1; }
  // تثخين
  let cur = keep; for (let t = 0; t < opt.thick; t++) { const nx = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (cur[i]) { nx[i] = 1; continue; } if ((x > 0 && cur[i - 1]) || (x < w - 1 && cur[i + 1]) || (y > 0 && cur[i - w]) || (y < h - 1 && cur[i + w])) nx[i] = 1; } cur = nx; }
  const out = document.createElement('canvas'); out.width = w; out.height = h; const ox = out.getContext('2d'); const od = ox.createImageData(w, h);
  for (let i = 0; i < n; i++) { const v = cur[i] ? 0 : 255; od.data[i * 4] = od.data[i * 4 + 1] = od.data[i * 4 + 2] = v; od.data[i * 4 + 3] = 255; }
  ox.putImageData(od, 0, 0); return out;
}


let _scls = null; const SC_L_SET = () => _scls && _scls.n === Object.keys(window.SC_PIC_L || {}).length ? _scls.s : (_scls = { n: Object.keys(window.SC_PIC_L || {}).length, s: new Set(Object.values(window.SC_PIC_L || {})) }).s; // صور الخطوط الجاهزة لا تُحوَّل ثانية
let _scdg = null; const SC_DG_SET = () => _scdg || (_scdg = new Set(typeof SC_PIC !== 'undefined' ? Object.keys(SC_PIC.diag).map((k) => SC_PIC.img[k]).filter(Boolean) : [])); // الرسوم ذات الأرقام تبقى رمادية (التحويل الخطي يمحو تفاصيلها)
let _cvs = null; const COV_SET = () => _cvs || (_cvs = new Set(typeof COV_IMG !== 'undefined' ? Object.values(COV_IMG).filter((v) => typeof v === 'string') : [])); // صور الكليشة (بسملة وشعارات) تبقى رمادية: التحويل الخطي يشوّه الخط والشعارات
const bwOn = () => { try { return localStorage.getItem(BW_K) === '1'; } catch { return false; } };
const BW_RE = /data:image\/(?:jpeg|jpg|png);base64,[A-Za-z0-9+\/=]+/g;
async function bwGray(url) {
  if (BWC.has(url)) return BWC.get(url);
  const out = await new Promise((res) => {
    const im = new Image(); im.onload = () => {
      try {
        if (lnOn() && window.SC_PIC_L && SC_L_SET().has(url)) return res(url);
        if (lnOn() && url !== LOGO && !COV_SET().has(url) && !SC_DG_SET().has(url) && !(typeof COV_DX !== 'undefined' && COV_DX && url === COV_DX.u)) return res(laRun(im, { maxW: Math.min(900, im.naturalWidth), detail: 0.4, thick: 1 }).toDataURL('image/png'));
        const w = im.naturalWidth; const h = im.naturalHeight; if (!w || !h) return res(url);
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0);
        const d = cx.getImageData(0, 0, w, h); const a = d.data;
        for (let i = 0; i < a.length; i += 4) { let v = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; v = (v - 128) * 1.25 + 128 + 6; v = v < 0 ? 0 : v > 255 ? 255 : v; a[i] = a[i + 1] = a[i + 2] = v; }
        cx.putImageData(d, 0, 0); res(cv.toDataURL('image/jpeg', 0.92));
      } catch { res(url); }
    }; im.onerror = () => res(url); im.src = url;
  });
  BWC.set(url, out); return out;
}
function bwCv(cv) { // تحويل لوحة رسم إلى رمادي (متزامن) عند تفعيل الخيار
  if (!bwOn()) return cv;
  try { const cx = cv.getContext('2d'); const d = cx.getImageData(0, 0, cv.width, cv.height); const a = d.data;
    for (let i = 0; i < a.length; i += 4) { let v = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; v = (v - 128) * 1.25 + 128 + 6; v = v < 0 ? 0 : v > 255 ? 255 : v; a[i] = a[i + 1] = a[i + 2] = v; }
    cx.putImageData(d, 0, 0); } catch {}
  return cv;
}
async function bwInSvg(svg) { // الصورة المضمَّنة داخل SVG تُحوَّل (رمادي أو خطوط) قبل الرسم
  if (!bwOn()) return svg;
  const urls = [...new Set(String(svg).match(BW_RE) || [])]; for (const u of urls) await bwGray(u);
  return String(svg).replace(BW_RE, (m) => BWC.get(m) || m);
}
async function bwSvg(svg) { // رسم SVG مضمَّن ← صورة رمادية (بدل مرشّح CSS الذي لا تدعمه مكتبة PDF)
  const m = svg.match(/<svg[^>]*?\swidth="([\d.]+)(?:px)?"[^>]*?\sheight="([\d.]+)(?:px)?"/); if (!m) return svg;
  const w = +m[1], h = +m[2]; if (!w || !h) return svg;
  const st = (svg.match(/^<svg[^>]*?\sstyle="([^"]*)"/) || [])[1] || '';
  let src = await bwInSvg(svg); if (!/xmlns=/.test(src.slice(0, 200))) src = src.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const url = await new Promise((res) => { const im = new Image(); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/png')); } catch { res(null); } }; im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
  if (url && lnOn() && [...SC_DG_SET()].some((u) => svg.includes(u))) BWC.set(url, url); // رسم مرقَّم: الناتج لا يُحوَّل خطياً ثانية (يمحو الأرقام)
  return url ? `<img class="bwsvg" src="${url}" width="${w}" height="${h}" style="${st}">` : svg;
}
async function bwS(h) { // يحوّل كل صور data: داخل نص HTML
  if (!bwOn() || !h) return h;
  h = String(h); { const sv = [...new Set(h.match(/<svg[\s\S]*?<\/svg>/g) || [])]; for (const x of sv) h = h.split(x).join(await bwSvg(x)); }
  const urls = [...new Set(String(h).match(BW_RE) || [])]; for (const u of urls) await bwGray(u);
  return String(h).replace(BW_RE, (m) => BWC.get(m) || m);
}
async function bwPrep() { // لـ Word: نجهّز نسخ الصور الرمادية مسبقاً ثم يختار b64u8 النسخة الرمادية
  if (!bwOn() || !EXAM) return;
  try {
    const strs = [JSON.stringify(EXAM)]; try { if (COV_DX && COV_DX.u) strs.push(COV_DX.u); } catch {}
    try { if (isMathF(EXAM)) exportParts().forEach((pt) => strs.push(withForm(pt.f, () => mathBody(pt.ka)))); else strs.push(exportHTML()); } catch {}
    for (const t of strs) { const urls = [...new Set(String(t).match(BW_RE) || [])]; for (const u of urls) await bwGray(u); }
  } catch (e) { console.error(e); }
}
function b64u8(dataUrl) { if (bwOn() && BWC.has(dataUrl)) dataUrl = BWC.get(dataUrl); const bin = atob(dataUrl.split(',')[1]); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; }
// أدوات مشتركة: keep=true يربط الفقرة بما بعدها (keepNext) ويمنع انقسامها، فتبقى الفقرة مع خياراتها والعنوان مع ما تحته.
function docxKit(D, base) {
  const F = 'Arial';
  const FULLW = 10300;
  const T = (text, o = {}) => new D.TextRun({ text: String(text ?? ''), font: F, size: o.size || base, bold: o.bold || o.red, italics: o.italics, color: o.red ? RED : o.color, rightToLeft: o.rtl, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined });
  const P = (runs, o = {}) => new D.Paragraph({ children: Array.isArray(runs) ? runs : [T(runs, o)], alignment: o.align, bidirectional: o.rtl, keepNext: !!o.keep, keepLines: true, spacing: { after: o.after ?? 40, before: o.before ?? 0 }, indent: o.indent ? { left: o.indent } : undefined, border: o.border });
  const fixedW = (cols) => ({ columnWidths: cols, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA } });
  const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const sb = { style: D.BorderStyle.SINGLE, size: 6, color: '000000' };
  const noB = { top: nb, bottom: nb, left: nb, right: nb, insideHorizontal: nb, insideVertical: nb };
  const shade = { type: D.ShadingType.CLEAR, fill: 'EEEEEE', color: 'auto' };
  // خلية: children نص أو مصفوفة TextRun/فقرات
  const TC = (content, o = {}) => new D.TableCell({
    children: Array.isArray(content) && content.length && content[0] instanceof D.Paragraph ? content : [P(Array.isArray(content) ? content : [T(content, o)], { align: o.align, after: 0, keep: o.keep, rtl: o.rtl })],
    columnSpan: o.span, shading: o.sh ? shade : undefined, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders,
  });
  // صفوف لا تنقسم، وكل صف مربوط بالذي يليه (عدا الأخير) فيبقى الجدول كله في صفحة واحدة
  const Rows = (rowsCells, keepAll) => rowsCells.map((cells, i) => new D.TableRow({ cantSplit: true, children: cells(keepAll || i < rowsCells.length - 1) }));
  // كسر البسط: مربع صغير، أعلاه فارغ للمعلم وأسفله الدرجة الكاملة
  const fracCell = (mark) => new D.TableCell({
    width: { size: 760, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER,
    borders: { top: sb, bottom: sb, left: sb, right: sb },
    children: [P(' ', { after: 0, keep: true, border: { bottom: sb }, size: 18 }), P([T(String(mark), { bold: true, size: base })], { align: D.AlignmentType.CENTER, after: 0, keep: true })],
  });
  return { F, FULLW, T, P, fixedW, nb, sb, noB, shade, TC, Rows, fracCell };
}
function docxFoot(D) { return new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, bidirectional: true, children: [new D.TextRun({ text: FOOT_TXT, size: 15, color: '8A8A8A', font: 'Arial', rightToLeft: true })] })] }); }
function docxSave(D, kids, margins, name) {
  const doc = new D.Document({ sections: [{ properties: { page: { margin: { ...margins, footer: 200 } } }, footers: { default: docxFoot(D) }, children: kids }] });
  return D.Packer.toBlob(doc).then((blob) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfLabel(name); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
}
function docxSig(D, m, size) {
  const runs = [new D.TextRun({ text: 'Best wishes', font: 'Arial', size, italics: true })];
  if (m.teacher) runs.push(new D.TextRun({ text: m.teacher, font: 'Arial', size, italics: true, break: 1 }));
  return new D.Paragraph({
    alignment: D.AlignmentType.CENTER, children: runs,
    frame: { type: 'alignment', width: 6000, height: m.teacher ? 620 : 340, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } },
  });
}
// الصورة داخل مربع w×h بنسبة أبعادها الحقيقية (لا تمدّد)
const IMG_DIM = new Map();
function preloadDims(urls) { return Promise.all([...new Set(urls)].filter((u) => u && !IMG_DIM.has(u)).map((u) => new Promise((res) => { const im = new Image(); im.onload = () => { IMG_DIM.set(u, [im.naturalWidth, im.naturalHeight]); res(); }; im.onerror = res; im.src = u; }))); }
function docxImg(D, dataUrl, w, h) {
  const d = IMG_DIM.get(dataUrl); let ww = w; let hh = h;
  if (d && d[0] && d[1]) { const s = Math.min(w / d[0], h / d[1]); ww = Math.round(d[0] * s); hh = Math.round(d[1] * s); }
  return new D.Paragraph({ alignment: D.AlignmentType.CENTER, keepNext: true, children: [new D.ImageRun({ data: b64u8(dataUrl), transformation: { width: ww, height: hh } })] });
}
function docxPassageParas(D, K, r, size) { return passageParas(r).map((p) => K.P(p, { after: 60, align: D.AlignmentType.JUSTIFIED, size, keep: true })); }

function ministryDocx(D, ka) {
  const K = docxKit(D, 24); const { T, P, TC, Rows, fixedW, FULLW, noB, fracCell } = K;
  const m = EXAM.meta; const book = C[m.grade]; const R = D.AlignmentType.RIGHT; const CTR = D.AlignmentType.CENTER;
  const kids = [];
  const red = (t) => T(t, { red: true });
  const optRuns = (it, sep, pre = (j) => '') => it.options.flatMap((o, j) => [...(j ? [T(sep)] : []), ...(pre(j) ? [T(pre(j))] : []), ka && it.ans === j ? red(o) : T(o)]);
  const qh = (n, name, mark) => new D.Table({ ...fixedW([FULLW - 760, 760]), borders: noB, rows: [new D.TableRow({ cantSplit: true, children: [
    TC([P([T(`Q${n} / ${name}`, { bold: true, size: 26 })], { keep: true, after: 0, border: { bottom: K.sb } })], { borders: { top: K.nb, left: K.nb, right: K.nb, bottom: K.nb } }), fracCell(mark)] })] });
  const sub = (t) => P(t, { bold: true, before: 80, keep: true });
  const boxed = (children) => new D.Table({ ...fixedW([FULLW]), rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ children, width: { size: FULLW, type: D.WidthType.DXA } })] })] });
  const dots = (keep) => P('……………………………………………………………………………………………………', { after: 100, keep });
  const termTxt = m.term === '2' ? 'Second' : 'First'; const PER = perOf(m);
  if (ka) kids.push(P([T(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { red: true, size: 28 })], { align: CTR, after: 120 }));
  kids.push(new D.Table({ ...fixedW([3900, 2500, 3900]), borders: noB, rows: [new D.TableRow({ children: [
    new D.TableCell({ children: [P('Kingdom of Saudi Arabia', { size: 20, after: 0 }), P('Ministry of Education', { size: 20, after: 0 }), ...(m.directorate ? [P(m.directorate, { size: 20, after: 0 })] : []), P(m.school || schoolDef(m), { size: 20, after: 0 })] }),
    new D.TableCell({ children: [docxImg(D, LOGO, 96, 51)] }),
    new D.TableCell({ children: [P(`${book.name} – English Language`, { size: 20, after: 0, align: R }), P(GRADE_EN[m.grade], { size: 20, after: 0, align: R }), P(`${termTxt} Term ${PER ? perEn(m) : 'Final Exam'} ${m.year || ''}`, { size: 20, after: 0, align: R }), P(`Time: ${m.time || ''}`, { size: 20, after: 0, align: R }), ...(showForm(m) ? [P(FORM_EN[m.form || 'A'], { size: 20, after: 0, align: R, bold: true })] : [])] }),
  ] })] }));
  kids.push(P('', { after: 60 }));
  const cell = (text, o = {}) => TC(text, { align: CTR, size: 20, bold: o.bold, w: o.w });
  kids.push(new D.Table({ alignment: CTR, ...fixedW(PER ? [1900, ...EN_PK(m).map(() => Math.floor(5200 / EN_PK(m).length)), 1200] : [1600, 900, 900, 900, 900, 900, 1000]), rows: [
    new D.TableRow({ children: (PER ? ['Question', ...EN_PK(m).map((x, i) => 'Q' + (i + 1)), 'Total'] : ['Question', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Total']).map((x) => cell(x)) }),
    new D.TableRow({ children: (PER ? ['Mark', ...EN_PK(m), String(perTot(m))] : ['Mark', '8', '9', '9', '9', '5', '40']).map((x, i, a) => cell(x, { bold: i === a.length - 1 && i > 0 })) }),
    new D.TableRow({ children: (PER ? ["Student's mark", ...EN_PK(m).map(() => ''), ''] : ["Student's mark", '', '', '', '', '', '']).map((x) => cell(x)) }),
  ] }));
  const arRuns = [[AR_INFO.name, '……………………………………'], [AR_INFO.cls, '……………'], [AR_INFO.seat, '……………']].flatMap(([lbl, dots], i) => [T((i ? '     ' : '') + lbl + ': ', { rtl: true, bold: true }), T(dots, { rtl: true })]);
  kids.push(P(arRuns, { rtl: true, align: R, before: 120, after: 60, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '000000' } } }));

  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  const c = PER ? null : EXAM.composition;
  if (!PER) kids.push(qh(1, 'Composition', 8));
  if (c) {
    kids.push(P(c.title, { bold: true, align: CTR, keep: true }));
    if (c.mode === 'wordbox') {
      kids.push(sub(c.instructions));
      kids.push(boxed([P(c.boxOrder.map((i) => c.answers[i]).join('  –  '), { align: CTR, after: 40, keep: true })]));
      const parts = c.paragraph.split(/_{2,}/); const runs = [];
      parts.forEach((pt, i) => { runs.push(T(pt)); if (i < parts.length - 1) runs.push(ka ? T(c.answers[i] || '', { red: true }) : T('__________')); });
      kids.push(P(runs, { before: 80, after: 80 }));
    } else {
      kids.push(sub(c.instructions || 'Write a paragraph answering the following questions:'));
      c.questions.forEach((q) => kids.push(P(`${c.questions.indexOf(q) + 1}. ${q}`, { indent: 300, keep: true })));
      if (ka) { kids.push(P([red(c.model || '')], { keep: true })); kids.push(P([T('Marking: vocabulary & language accuracy (3) · punctuation (1) · coherence & sequence of ideas (2) · relevance to the topic (2).', { red: true, size: 20 })])); }
      else for (let i = 0; i < 8; i++) kids.push(dots(i < 7));
    }
  }
  const r = EXAM.reading;
  const EP = PER ? enPer(m) : null; const QI = (i) => (PER ? EP.pres.slice(0, i).filter(Boolean).length + 1 : i + 2); const EPK = (i) => (PER ? String(EP.mk[i]) : 9); const _k1 = kids.length;
  kids.push(qh(QI(0), 'Reading Comprehension', EPK(0)));
  if (r) {
    kids.push(P(r.title, { bold: true, align: CTR, keep: true }));
    kids.push(boxed(docxPassageParas(D, K, r)));
    kids.push(sub('A- Choose the correct answer:'));
    r.mcq.forEach((q, i) => { kids.push(P(`${i + 1}. ${q.stem}`, { keep: true })); kids.push(P(optRuns(q, '      ', (j) => `${L[j]}) `), { indent: 300 })); });
    if (r.tf.length) kids.push(sub('B- Write (T) for true or (F) for false:'));
    r.tf.forEach((t, i) => kids.push(P([T(`${i + 1}. ${t.s}   ( `), ka ? red(t.ans ? 'T' : 'F') : T('    '), T(' )')], { keep: i < r.tf.length - 1 })));
  }
  if (PER && !EP.pres[0]) kids.length = _k1;
  const _k2 = kids.length;
  kids.push(qh(QI(1), 'Grammar', EPK(1)));
  if (EXAM.grammar.length) {
    kids.push(sub('A- Choose the correct answer:'));
    EXAM.grammar.filter((x) => x.kind === 'mcq').forEach((it, n) => kids.push(P([T(`${n + 1}. ${it.stem}  (`), ...optRuns(it, ' – '), T(')')])));
    const gd = EXAM.grammar.filter((x) => x.kind === 'do');
    if (gd.length) {
      kids.push(sub('B- Do as shown between brackets:'));
      gd.forEach((it, n) => { kids.push(P(`${n + 1}. ${it.sentence}     (${it.instruction})`, { keep: true })); kids.push(ka ? P([red(it.answer)], { after: 100 }) : dots(false)); });
    }
  }
  if (PER && !EP.pres[1]) kids.length = _k2;
  const _k3 = kids.length;
  kids.push(qh(QI(2), 'Vocabulary', EPK(2)));
  if (EXAM.vocab.length) {
    const V = EXAM.vocab;
    const nm = !V.some((x) => x.kind === 'mcq');
    if (!nm) kids.push(sub('A- Choose the correct answer:'));
    V.filter((x) => x.kind === 'mcq').forEach((it, n) => kids.push(P([T(`${n + 1}. ${it.stem}   (`), ...optRuns(it, ' – '), T(')')])));
    const mt = V.filter((x) => x.kind === 'match');
    if (mt.length) {
      kids.push(sub('B- Match the word with its meaning:'));
      kids.push(new D.Table({ ...fixedW([FULLW / 2, FULLW / 2]), borders: noB, rows: Rows(mt.map((it, n) => (keep) => {
        const src = EXAM.matchOrder[n];
        return [TC(`${n + 1}. ${it.word}`, { keep }), TC([T('( '), ka ? red(String(src + 1)) : T('   '), T(` ) ${mt[src].meaning}`)], { keep })];
      })) }));
    }
    const pics = V.filter((x) => x.kind === 'picture');
    if (pics.length) {
      kids.push(sub((nm ? 'A' : 'C') + '- Write the correct word under each picture:'));
      kids.push(boxed([P(EXAM.picBox.map((k) => pics[k].word).join('  –  '), { align: CTR, after: 40, keep: true })]));
      const third = Math.floor(FULLW / 3);
      const picCell = (it, keep) => new D.TableCell({ width: { size: third, type: D.WidthType.DXA }, children: [
        it?.img ? docxImg(D, it.img, 130, 100) : P(' ', { after: 1300, keep: true }),
        it ? (ka ? P([red(it.word)], { align: CTR, after: 40, keep }) : P('……………………', { align: CTR, after: 40, keep })) : P(' ', { keep }),
      ] });
      const groups = []; for (let i = 0; i < pics.length; i += 3) groups.push(pics.slice(i, i + 3));
      kids.push(new D.Table({ ...fixedW([third, third, third]), rows: Rows(groups.map((g) => (keep) => [0, 1, 2].map((k) => picCell(g[k], keep)))) }));
    }
    const od = V.filter((x) => x.kind === 'odd');
    if (od.length) {
      kids.push(sub('D- Circle the odd word:'));
      od.forEach((it, n) => kids.push(P([T(`${n + 1}. `), ...optRuns(it, ' – ')])));
    }
  }
  if (PER && !EP.pres[2]) kids.length = _k3;
  const _k4 = kids.length;
  kids.push(qh(PER ? QI(3) : 5, 'Orthography', PER ? EP.mk[3] : 5));
  if (EXAM.spelling.length) {
    kids.push(sub('Choose the missing letter:'));
    const spPic = PER && (m.grade === 'wc1' || m.grade === 'wc2');
    const sRuns = (it, i) => P([T(`${i + 1}. ${it.sentence}   (`), ...it.choices.flatMap((x, j) => [...(j ? [T(' – ')] : []), ka && it.ans === j ? red(x) : T(x)]), T(')')]);
    if (spPic) { const pw = 1700; kids.push(new D.Table({ ...fixedW([FULLW - pw, pw]), rows: Rows(EXAM.spelling.map((it, i) => (keep) => { const im = libImg(it.word); return [new D.TableCell({ width: { size: FULLW - pw, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, children: [sRuns(it, i)] }), new D.TableCell({ width: { size: pw, type: D.WidthType.DXA }, children: [im ? docxImg(D, im, 80, 62) : P(' ', { keep })] })]; })) })); }
    else EXAM.spelling.forEach((it, i) => kids.push(sRuns(it, i)));
  }
  if (PER && !EP.pres[3]) kids.length = _k4;
  if (!ka) kids.push(docxSig(D, m, 24));
  return kids;
}

function autoBigHeadDocx(D, kids, m) {
  const I = bigInfo(m); const CTR = D.AlignmentType.CENTER; const RT = D.AlignmentType.RIGHT;
  const sb = { style: D.BorderStyle.SINGLE, size: 6, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const R = (t, o = {}) => new D.TextRun({ text: String(t), font: 'Arial', size: o.size || 19, sizeComplexScript: o.size || 19, bold: o.b !== false, boldComplexScript: o.b !== false, rightToLeft: true });
  const Pa = (t, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.al || CTR, spacing: { after: 0 }, children: Array.isArray(t) ? t : [R(t, o)] });
  const C = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, rowSpan: o.rows, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || ALL, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 30, bottom: 30, left: 80, right: 80 } });
  const TB = (cols, rows, o = {}) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows, borders: o.borders });
  const Row = (cells, h) => new D.TableRow({ cantSplit: true, children: cells, height: h ? { value: h, rule: D.HeightRule.ATLEAST } : undefined });
  const info = TB([2100, 2200], [['الصف الدراسي', I.grade], ['المادة', 'اللغة الإنجليزية'], ['عدد صفحات الأسئلة', I.np], ['زمن الاختبار', I.time], ['التاريخ', I.date]].map(([a, b]) => Row([C(Pa(a, { size: 18 }), { fill: 'F2F2F2' }), C(Pa(b, { b: false, size: 18 }))], 250)));
  kids.push(TB([3700, 2200, 4400], [Row([
    C([Pa('المملكة العربية السعودية'), Pa('وزارة التعليم'), Pa(I.dir), Pa(I.school)]),
    C([docxImg(D, LOGO, 96, 51), new D.Table({ alignment: CTR, layout: D.TableLayoutType.FIXED, width: { size: 1000, type: D.WidthType.DXA }, columnWidths: [1000], rows: [Row([C(Pa(''), {})], 300), Row([C(Pa('40', { size: 22 }))], 280)] }), Pa('', { b: false, size: 4 })], { borders: NONE }),
    C(info, { borders: NONE }),
  ])], { borders: NONE }));
  kids.push(new D.Paragraph({ bidirectional: true, alignment: CTR, spacing: { before: 60, after: 60 }, children: [R(I.title, { size: 21 })] }));
  const cw = [1350, 950, 1150, 1950, 1650, 3250];
  const H = (t, o = {}) => C(Pa(t), { fill: 'F2F2F2', ...o }); const E = () => C(Pa('', { b: false }));
  const tips = C(BIG_TIPS.map((t) => Pa('• ' + t, { al: RT, b: false, size: 17 })), { rows: 8 });
  kids.push(TB(cw, [
    Row([H('اسم الطالب', { span: 2 }), C(Pa(''), { span: 4 })], 380),
    Row([H('الأسئلة', { rows: 2 }), H('الدرجة', { span: 2 }), H('المعلم المصحح وتوقيعه', { rows: 2 }), H('المراجع وتوقيعه', { rows: 2 }), tips]),
    Row([H('رقمًا'), H('كتابة')]),
    ...[...I.qs, 'المجموع'].map((q) => Row([H(q), E(), E(), E(), E()], 260)),
  ]));
  kids.push(new D.Paragraph({ spacing: { before: 0, after: 0, line: 200, lineRule: D.LineRuleType.EXACT }, children: [] }));
}
function autoDocx(D, ka) {
  const K = docxKit(D, 20); const { T, P, TC, fixedW, noB, fracCell } = K;
  const m = EXAM.meta; const CTR = D.AlignmentType.CENTER; const MK = autoMk(); let qn = 0; const QN = (x = '.') => (++qn) + x;
  const { gm, vm, pics, r, c, sp } = autoParts();
  const red = (t, o = {}) => T(t, { ...o, red: true });
  const kids = [];
  const W = 10300;
  const sb = K.sb; const nb = K.nb;
  const allB = { top: sb, bottom: sb, left: sb, right: sb };
  const sep = () => kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 0, after: 0, line: 40, lineRule: D.LineRuleType.EXACT }, children: [new D.TextRun({ text: '', size: 2 })] }));
  const shd = (fill) => ({ type: D.ShadingType.CLEAR, fill, color: 'auto' });
  const cellX = (children, o = {}) => new D.TableCell({ children, columnSpan: o.span, rowSpan: o.rowSpan, verticalMerge: o.vm, shading: o.fill ? shd(o.fill) : undefined, verticalAlign: o.va || D.VerticalAlign.CENTER, borders: o.borders, margins: o.margins });
  const It = (t, o = {}) => T(t, { italics: true, ...o });
  const NB = { top: nb, bottom: nb, left: nb, right: nb };
  // سؤال اختيار: سطر السؤال ثم ثلاثة خيارات A) B) C) وخط فاصل خفيف أسفلها؛ الصفان لا ينفصلان
  const lg = { style: D.BorderStyle.SINGLE, size: 6, color: 'D6D6D6' };
  const mcqT = (n, stem, q) => {
    const k = q.options.length; const cw = Math.floor(W / k);
    return new D.Table({ ...fixedW(Array(k).fill(cw)), borders: noB, rows: [
      new D.TableRow({ cantSplit: true, children: [cellX([new D.Paragraph({ keepNext: true, keepLines: true, spacing: { before: 60, after: 0 }, children: [It(`${n}. ${stem}`, { bold: true })] })], { span: k, borders: NB })] }),
      new D.TableRow({ cantSplit: true, children: q.options.map((x, j) => { const ok = ka && q.ans === j; return cellX([new D.Paragraph({ keepLines: true, spacing: { after: 60 }, indent: { left: 300 }, children: [ok ? red(`${LA[j]})  `) : T(`${LA[j]})  `, { bold: true }), ok ? red(x) : T(x)] })], { borders: { top: nb, left: nb, right: nb, bottom: lg }, fill: ok ? 'FDE8E8' : undefined }); }) }),
    ] });
  };
  const head = (name, n, title, mark) => {
    sep();
    kids.push(new D.Table({ ...fixedW([W - 760, 760]), borders: noB, rows: [new D.TableRow({ cantSplit: true, children: [
      TC([P([T(` ${name} `, { bold: true, color: 'FFFFFF', size: 21, fill: SEC_COL[name].slice(1) })], { keep: true, after: 60 }), new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 60 }, children: [new D.TextRun({ text: `${n} ${title}`, font: 'Arial', size: 20, bold: true, italics: true, underline: {} })] })], { borders: { top: nb, left: nb, right: nb, bottom: nb } }), fracCell(mark)] })] }));
  };
  // عنوان القسم صفاً أول داخل جدول القسم نفسه (فلا ينفصل عن الجدول في Word)، وعمود أخير ضيق للدرجة
  const headRow = (name, n, title, mark, span) => new D.TableRow({ cantSplit: true, children: [
    cellX([P([T(` ${name} `, { bold: true, color: 'FFFFFF', size: 21, fill: SEC_COL[name].slice(1) })], { keep: true, after: 60 }), new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 60 }, children: [new D.TextRun({ text: `${n} ${title}`, font: 'Arial', size: 20, bold: true, italics: true, underline: {} })] })], { span, borders: NB, va: D.VerticalAlign.BOTTOM }),
    fracCell(mark)] });
  if (ka) kids.push(P([T(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { red: true, size: 26 })], { align: CTR, after: 100 }));
  if (m.bigHead) autoBigHeadDocx(D, kids, m); else {
  // الرأس: مربع الوزارة (حد أخضر فاتح) · الشعار · مربع المادة (رمادي)
  const lines = (arr) => arr.map((l) => P(l, { align: CTR, after: 0, size: 21 }));
  const gB = { style: D.BorderStyle.SINGLE, size: 8, color: 'A9D18E' };
  kids.push(new D.Table({ ...fixedW([4000, 2300, 4000]), borders: noB, rows: [new D.TableRow({ children: [
    cellX(lines([`Kingdom of Saudi Arabia Ministry of Education${m.directorate ? ', ' + m.directorate : ''}`, m.school || schoolDef(m)]), { borders: { top: gB, bottom: gB, left: gB, right: gB } }),
    cellX([docxImg(D, LOGO, 104, 56)], { borders: { top: nb, bottom: nb, left: nb, right: nb } }),
    cellX(lines(autoHeadLines(m)), { fill: 'EDEDED', borders: { top: nb, bottom: nb, left: nb, right: nb } }),
  ] })] }));
  sep(); kids.push(P('', { after: 60 }));
  // خانات الدرجة والمصحح والمراجع: عناوين رمادية وتحتها مربعات فارغة
  const blue = { style: D.BorderStyle.SINGLE, size: 8, color: '2F5597' };
  const gap = () => cellX([P('', { after: 0 })], { borders: { top: nb, bottom: nb, left: nb, right: nb } });
  const lab = (runs) => cellX([P(runs, { align: CTR, after: 0 })], { fill: 'EDEDED', borders: { top: nb, bottom: nb, left: nb, right: nb } });
  const box = () => cellX([P(' ', { after: 0, size: 20 })], { borders: { top: blue, bottom: blue, left: blue, right: blue } });
  kids.push(new D.Table({ ...fixedW([2350, 300, 2350, 300, 2350, 300, 2350]), borders: noB, rows: [
    new D.TableRow({ children: [lab([T('Written Exam', { bold: true, size: 16 }), new D.TextRun({ text: '40', bold: true, size: 16, font: 'Arial', break: 1 })]), gap(), lab([T('Written', { bold: true, size: 18 })]), gap(), lab([T('المصحح', { bold: true, rtl: true })]), gap(), lab([T('المراجع', { bold: true, rtl: true })])] }),
    new D.TableRow({ height: { value: 160, rule: D.HeightRule.EXACT }, children: [gap(), gap(), gap(), gap(), gap(), gap(), gap()] }),
    new D.TableRow({ height: { value: 480, rule: D.HeightRule.ATLEAST }, children: [box(), gap(), box(), gap(), box(), gap(), box()] }),
  ] }));
  sep(); kids.push(P('', { after: 60 }));
  // اسم الطالب ورقم الجلوس (من اليمين إلى اليسار)
  kids.push(new D.Table({ ...fixedW([1400, 4300, 1300, 3300]), visuallyRightToLeft: true, borders: noB, rows: [new D.TableRow({ height: { value: 400, rule: D.HeightRule.ATLEAST }, children: [
    cellX([P([T('اسم الطالب', { bold: true, rtl: true })], { align: CTR, after: 0, rtl: true })], { fill: 'DAE3F3', borders: { top: nb, bottom: nb, left: nb, right: nb } }),
    cellX([P('', { after: 0 })], { fill: 'F2F2F2', borders: { top: nb, bottom: nb, left: { style: D.BorderStyle.SINGLE, size: 24, color: 'FFFFFF' }, right: { style: D.BorderStyle.SINGLE, size: 24, color: 'FFFFFF' } } }),
    cellX([P([T('رقم الجلوس', { bold: true, rtl: true })], { align: CTR, after: 0, rtl: true })], { fill: 'DAE3F3', borders: { top: nb, bottom: nb, left: nb, right: nb } }),
    cellX([P('', { after: 0 })], { fill: 'F2F2F2', borders: { top: nb, bottom: nb, left: { style: D.BorderStyle.SINGLE, size: 24, color: 'FFFFFF' }, right: nb } }),
  ] })] }));
  }
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  let n = 0;
  if (gm.length) { head('Grammar', QN(), AUTO_TXT.g, MK.g); gm.forEach((q) => kids.push(mcqT(++n, q.stem, q))); }
  if (sp.length) { head('Orthography', QN(), AUTO_TXT.g, MK.s); sp.forEach((q) => kids.push(mcqT(++n, orthoStem(q), { options: q.choices, ans: q.ans }))); }
  if (vm.length || pics.length) {
    if (!pics.length) head('Vocabulary', QN(), AUTO_TXT.v, MK.v);
    vm.forEach((q, i) => kids.push(mcqT(i + 1, q.stem, q)));
    if (pics.length) {
      sep();
      const hb = { style: D.BorderStyle.SINGLE, size: 10, color: '9A9A9A' };
      const RB = { top: nb, left: nb, right: nb, bottom: lg };
      const tx = (t, o = {}) => [P([T(t, o)], { after: 0, keep: true, align: o.align })];
      const th = (t, span) => cellX(tx(t, { bold: true }), { span, borders: { top: nb, left: nb, right: nb, bottom: hb } });
      kids.push(new D.Table({ ...fixedW([620, 1750, 1000, 1650, 600, 820, 3100, 760]), borders: noB, rows: [
        headRow('Vocabulary', QN(), AUTO_TXT.v, MK.v, 7),
        new D.TableRow({ cantSplit: true, children: [th('Pictures', 4), cellX(tx(''), { borders: NB }), th('Words', 2), cellX(tx(''), { borders: NB })] }),
        ...pics.map((it, k) => new D.TableRow({ cantSplit: true, height: { value: 1180, rule: D.HeightRule.ATLEAST }, children: [
          cellX(tx(`${k + 1}.`, { bold: true }), { borders: RB }),
          cellX(it.img ? [docxImg(D, it.img, 96, 64)] : tx(' '), { borders: RB }),
          cellX(tx('Answer:', { color: '444444' }), { borders: RB }),
          cellX([P([ka ? red(L9[EXAM.picBox.indexOf(k)]) : T(' ')], { align: CTR, after: 0, keep: true, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '333333' } } })], { borders: RB }),
          cellX(tx(''), { borders: NB }),
          cellX(tx(`(${L9[k]})`, { bold: true }), { borders: RB }),
          cellX(tx(pics[EXAM.picBox[k]].word), { borders: RB }),
          cellX(tx(''), { borders: NB }),
        ] }))] }));
    }
  }
  if (r) {
    sep();
    const RB = { top: nb, left: nb, right: nb, bottom: lg };
    const tfc = (ok, tx, last) => cellX([P([ka && ok ? red('☑ ') : T('☐ ', { color: '555555' }), ka && ok ? red(tx) : T(tx, { bold: true, size: 19 })], { after: 0, keep: !last })], { fill: ka && ok ? 'FDE8E8' : undefined, borders: RB });
    const pas = cellX(passageParas(r).map((p) => new D.Paragraph({ alignment: D.AlignmentType.JUSTIFIED, keepNext: true, keepLines: true, spacing: { after: 80 }, children: [new D.TextRun({ text: p, font: 'Cambria', size: 23 })] })), { span: 3, borders: NB });
    const rows = [headRow('Reading', QN(), AUTO_TXT.r, MK.r, 3), new D.TableRow({ cantSplit: true, children: [pas, cellX([P('', { after: 0, keep: true })], { borders: NB })] })];
    r.tf.forEach((tt, i) => { const last = i === r.tf.length - 1; rows.push(new D.TableRow({ cantSplit: true, height: { value: 540, rule: D.HeightRule.ATLEAST }, children: [
      cellX([new D.Paragraph({ keepNext: !last, keepLines: true, spacing: { after: 0 }, children: [T(`${i + 1}. ${tt.s}`)] })], { borders: RB }),
      tfc(tt.ans, 'True', last), tfc(!tt.ans, 'False', last), cellX([P('', { after: 0 })], { borders: NB }),
    ] })); });
    kids.push(new D.Table({ ...fixedW([6740, 1400, 1400, 760]), borders: noB, rows }));
    // اختبارات قديمة فيها أسئلة اختيار للقراءة
    r.mcq.forEach((q, i) => kids.push(mcqT(i + 1, q.stem, q)));
  }
  if (c && c.mode === 'wordbox') {
    kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 240, after: 0 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '9A9A9A' } }, children: [T('', { size: 4 })] }));
    head('Writing', QN('-'), AUTO_TXT.wb, MK.w);
    const bo = c.boxOrder && c.boxOrder.length === c.answers.length ? c.boxOrder : c.answers.map((_, i) => i);
    kids.push(new D.Paragraph({ keepNext: true, alignment: CTR, spacing: { after: 60 }, children: [T(c.title || '', { bold: true })] }));
    kids.push(new D.Table({ ...fixedW([W]), rows: [new D.TableRow({ cantSplit: true, children: [cellX([new D.Paragraph({ alignment: CTR, keepNext: true, spacing: { before: 40, after: 40 }, children: [T(bo.map((i) => c.answers[i]).join('  –  '), { bold: true })] })], { borders: allB })] })] }));
    const parts = String(c.paragraph || '').split(/_{2,}/); const runs = [];
    parts.forEach((pt, i) => { runs.push(T(pt)); if (i < parts.length - 1) runs.push(ka ? red(c.answers[i] || '') : T('__________')); });
    kids.push(new D.Paragraph({ spacing: { before: 100, after: 80, line: 400 }, children: runs }));
  } else if (c) {
    kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 240, after: 0 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 8, color: '9A9A9A' } }, children: [T('', { size: 4 })] }));
    head('Writing', QN('-'), AUTO_TXT.w, MK.w);
    kids.push(new D.Paragraph({ keepNext: true, keepLines: true, spacing: { after: 80 }, children: [new D.TextRun({ text: `(${(c.words || []).join(' – ')})`, font: 'Cambria', size: 23 })] }));
    if (ka) { kids.push(P([red(c.model || '')], { keep: true })); kids.push(P([T('Marking: vocabulary & language accuracy (3) · punctuation (1) · coherence & sequence of ideas (2) · relevance to the topic (2).', { red: true, size: 18 })])); }
    else { // خمسة أسطر منقطة (صفوف جدول حتى لا يدمجها Word في حد واحد)
      const dl = { style: D.BorderStyle.DOTTED, size: 6, color: '666666' };
      kids.push(new D.Table({ ...fixedW([W]), borders: noB, rows: Array.from({ length: 5 }, (_, i) => new D.TableRow({ cantSplit: true, height: { value: 500, rule: D.HeightRule.EXACT }, children: [cellX([P('', { after: 0, keep: i < 4 })], { borders: { top: nb, left: nb, right: nb, bottom: dl } })] })) }));
    }
  }
  if (!ka) kids.push(autoSigDocx(D, m));
  if (ka) {
    kids.push(P('Quick key (for the auto-correction system):', { bold: true, before: 160, keep: true }));
    for (const [title, letters, off] of autoKeyRows()) {
      kids.push(P(title, { bold: true, before: 80, keep: true }));
      kids.push(new D.Table({ ...fixedW(letters.map(() => 450)), rows: [new D.TableRow({ cantSplit: true, children: letters.map((_, i) => TC(String(i + 1 + (off || 0)), { align: CTR, keep: true })) }), new D.TableRow({ cantSplit: true, children: letters.map((l) => TC([red(l)], { align: CTR })) })] }));
    }
  }
  return kids;
}
// توقيع قالب التصحيح الآلي: مربع بحد أخضر أسفل يسار الصفحة الأخيرة، بخط يدوي
function autoSigDocx(D, m) {
  const g = { style: D.BorderStyle.SINGLE, size: 8, color: '9BBB59', space: 4 };
  const run = (t, br) => new D.TextRun({ text: t, font: 'Lucida Handwriting', size: 20, italics: true, bold: true, break: br ? 1 : 0 });
  return new D.Paragraph({
    alignment: D.AlignmentType.CENTER, border: { top: g, bottom: g, left: g, right: g },
    children: [run('My best wishes'), ...(m.teacher ? [run('Teacher ' + m.teacher, true)] : [])],
    frame: { type: 'alignment', width: 4200, height: m.teacher ? 700 : 400, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.LEFT, y: D.VerticalPositionAlign.BOTTOM } },
  });
}

async function exportDOCX() {
  if (!EXAM) return;
  if (isMathF(EXAM)) return mathExportDOCX();
  busyBtns(true);
  try {
    if (!window.docx) await loadScript('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js');
    const D = gzDocx(await dxLevel()); const auto = isAuto(); await bwPrep();
    await preloadDims([LOGO, ...exportForms().flatMap((f) => peItems(f).map((x) => x.img))]);
    const pe = isPEnF(EXAM);
    const build = pe ? peDocx : auto ? autoDocx : ministryDocx;
    let kids = [];
    exportParts().forEach((pt, i) => { if (i) kids.push(new D.Paragraph({ children: [new D.PageBreak()] })); kids = kids.concat(withForm(pt.f, () => build(D, pt.ka))); });
    await docxSave(D, kids, auto ? { top: 700, bottom: 700, left: 760, right: 760 } : { top: 720, bottom: 720, left: 800, right: 800 }, fileBase() + (auto ? ' تصحيح آلي' : pe ? ' ابتدائي' : '') + '.docx');
    toast('تم تنزيل ملف Word.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف Word.'); }
  finally { busyBtns(false); }
}

// ===================== المرحلة ٣: المعاينة =====================
// المعاينة: الورقة تُرسم بعرض A4 الحقيقي ثم تُصغَّر كصورة (transform) لتناسب الشاشة —
// فلا تتغير أحجام الخطوط ولا يعاد ترتيب النصوص على الجوال.
// المعاينة بالصفحات الفعلية: نفس عرض ملف PDF وهوامشه وطريقة تقسيمه (paginate)، ثم تُعرض كل صفحة A4 وحدها
// وتُصغَّر كصورة لتناسب الشاشة — فما يظهر هنا هو ما سيخرج في الملف صفحةً صفحة.
const FOOT_TXT = ''; // الختم محذوف من أسفل الأوراق
function footPNG() { const c = document.createElement('canvas'); c.width = 900; c.height = 40; const x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#8a8a8a'; x.font = '22px Arial, sans-serif'; x.fillText(FOOT_TXT, 450, 21); return c.toDataURL('image/png'); }
const A4W = 210 * 96 / 25.4; const A4H = 297 * 96 / 25.4;
// ----- تحديد عدد الصفحات: ترتيب الورقة على صفحة أعرض قليلاً (سطور وخطوط ومسافات أصغر) حتى يتسع المحتوى -----
const PG_LV = [[1, 0], [1, 1], [0.96, 1], [0.92, 1], [0.88, 1], [0.84, 1], [0.8, 1]]; // [التصغير، ضغط المسافات]: نضغط المسافات أولاً ثم نصغّر الخط
const pgImgs = async (el) => { const ims = [...el.querySelectorAll('img')]; await Promise.race([Promise.all(ims.map((im) => (im.decode ? im.decode().catch(() => 0) : im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 3000))]); await new Promise((r) => setTimeout(r, 30)); };
// الورقة بعرض ثابت (١٩٤mm): عند تصغير الخط لتقليل الصفحات يصير الحاوي أعرض منها فتلتصق بيمينه (اتجاه الصفحة RTL) وتظهر مائلة؛ نتركها تملأ الحاوي
const pgCmp = (el, gz) => { const x = el && el.firstElementChild; if (x) { x.classList.toggle('cmpx', !!gz.cmp); if (x.classList.contains('sheet')) x.style.width = 'auto'; } if (el && el.querySelectorAll) { el.querySelectorAll('.sheet').forEach((sh) => { sh.style.width = 'auto'; }); if (gz && gz.pageH) el.querySelectorAll('.covpg').forEach((c) => { c.style.height = gz.pageH + 'px'; }); } };
let PGN = 0; try { PGN = +(localStorage.getItem('mihak_pgn') || 0) || 0; } catch {}
const pgSet = (v) => { PGN = +v || 0; try { localStorage.setItem('mihak_pgn', String(PGN)); } catch {} };
function pgGeom(g, z, cmp) { const iw = Math.round(g.iw / z); return { iw, pageH: Math.floor(2 * iw * (g.pageH / g.iw)) / 2, z: g.iw / iw, m: g.m, cmp: cmp || 0 }; }
// make(gz) يرتّب الورقة بهذا المقاس ويعيد { n, ... }؛ نجرّب مقاسات أصغر تدريجياً حتى n ≤ N
// N=0 («تلقائي»): نقيس الحجم الطبيعي، ثم نبحث عن أقل عدد صفحات ممكن بضغط لا يتجاوز ٩٢٪ (مسافات ثم خط)، وإلا نبقيه طبيعياً
const PG_AUTO_MIN = 0.92;
async function pgFit(g, N, make) {
  let r = null;
  if (!N) {
    const lv = PG_LV.filter(([z]) => z >= PG_AUTO_MIN); const gz0 = pgGeom(g, 1, 0); r = await make(gz0); if (!r) return null; r.gz = gz0; r.ok = true;
    if (r.n <= 1) return r;
    const last = lv[lv.length - 1]; const gzL = pgGeom(g, last[0], last[1]); const rl = await make(gzL); if (!rl) return null;
    if (rl.n >= r.n) return r;
    for (const [z, cmp] of lv.slice(1)) { const gz = pgGeom(g, z, cmp); const rr = (z === last[0] && cmp === last[1]) ? rl : await make(gz); if (!rr) return null; if (rr.n <= rl.n) { rr.gz = gz; rr.ok = true; rr.auto = 1; return rr; } }
    return r;
  }
  for (const [z, cmp] of (N ? PG_LV : [[1, 0]])) { const gz = pgGeom(g, z, cmp); r = await make(gz); if (!r) return null; r.gz = gz; if (!N || r.n <= N) { r.ok = true; return r; } }
  r.ok = false; return r;
}
const pgNote = (r, N) => (!N && r && r.auto && r.gz ? (r.gz.z < 1 ? ` — ضُغطت الورقة تلقائياً لتقلّ الصفحات (${Math.round(r.gz.z * 100)}٪)` : ' — ضُغطت المسافات تلقائياً لتقلّ الصفحات') : N && r && !r.ok ? ` — لا يتسع في ${N === 1 ? 'صفحة' : N === 2 ? 'صفحتين' : N + ' صفحات'} حتى بأصغر خط مقروء` : N && r && r.gz && r.gz.z < 1 ? ` — مضغوطة لتتسع (${Math.round(r.gz.z * 100)}٪)` : '');
// صفحات المعاينة: كل صفحة منفصلة بإطارها
function pgPagesHTML(inner, n, g, gz, extra) {
  return Array.from({ length: n }, (_, i) => `<div class="pvp"><div class="pg"><div class="pgin" style="top:${g.m[0]}mm;left:${g.m[3]}mm;width:${g.iw}px;height:${g.pageH}px"><div style="position:absolute;left:0;top:0;width:${gz.iw}px;height:${gz.pageH}px;overflow:hidden;transform:scale(${gz.z});transform-origin:0 0"><div style="position:absolute;top:${-i * gz.pageH}px;left:0;width:${gz.iw}px">${inner}</div></div>${extra && extra(i) || ''}</div><div class="pgft">${FOOT_TXT}</div></div></div><div class="pvn">صفحة ${i + 1} من ${n}</div>`).join('');
}
// مستوى الضغط المناسب لعدد الصفحات المطلوب: نقيسه في عنصر القياس نفسه الذي تستخدمه المعاينة، فيتطابق PDF مع ما تراه
async function pgPick(html, N, nat) {
  const g = pvGeom(); if (nat) return pgGeom(g, 1, 0);
  const r = await pgFit(g, N, async (gz) => {
    const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = gz.iw + 'px'; meas.innerHTML = html; pgCmp(meas, gz); document.body.appendChild(meas);
    try { await pgImgs(meas); try { negFix(meas); } catch {} paginate(meas, gz.pageH); return { n: Math.max(1, Math.ceil((meas.scrollHeight - 24) / gz.pageH)) }; } finally { meas.remove(); }
  });
  return r ? r.gz : pgGeom(g, 1, 0);
}
function pvGeom() {
  const m = isMath() ? [10, 11, 10, 11] : isAuto() ? [6, 7, 6, 7] : [8, 8, 8, 8]; const mm = 96 / 25.4;
  const iw = Math.floor((210 - m[1] - m[3]) * mm); const ratio = (297 - m[0] - m[2]) / (210 - m[1] - m[3]);
  return { m, iw, pageH: Math.floor(2 * iw * ratio) / 2 };
}
function fitPreview() {
  const body = $('pvBody'); const s = Math.min(1, (body.clientWidth - 24) / A4W);
  body.querySelectorAll('.pvp').forEach((pp) => { pp.style.width = Math.round(A4W * s) + 'px'; pp.style.height = Math.round(A4H * s) + 'px'; pp.firstElementChild.style.transform = s < 1 ? `scale(${s})` : ''; });
}
let PV_SEQ = 0;
async function renderPreview(again) {
  try { await renderPreview0(); } catch (e) {
    console.error(e); document.querySelectorAll('.pvmeasure').forEach((x) => x.remove());
    // محاولة ثانية تلقائية (أحياناً يفشل أول ترتيب على الجوال بسبب الذاكرة أو تأخر الخطوط)
    if (again !== 'retry') { await new Promise((r) => setTimeout(r, 700)); return renderPreview('retry'); }
    const why = String((e && (e.message || e)) || '').replace(/[<>&]/g, '').slice(0, 160);
    $('pvBody').innerHTML = '<div class="pvn" style="margin-top:30px">تعذّر عرض المعاينة. <button type="button" class="btn sec" id="pvRetry" style="margin-top:10px">إعادة المحاولة</button><br><small>ويمكنك التنزيل مباشرة بزر PDF أو Word.</small><br><small dir="ltr" style="opacity:.7">' + why + '</small></div>';
    $('pvRetry').onclick = () => renderPreview();
  }
}
async function renderPreview0() {
  const seq = ++PV_SEQ; const body = $('pvBody'); const g = pvGeom();
  body.innerHTML = '<div class="pvn" style="margin-top:30px">جارٍ ترتيب الصفحات…</div>'; $('pvCount').textContent = ''; $('pvCount').classList.remove('bad');
  const mkHtml = (key) => isMath() ? `<div class="msheet${isPrim() ? ' prim' : ''}">${paperHTML(key).replace(/class="pbreak keypage"/g, 'class="keypage"')}</div>` : `<div class="sheet exp${isAuto() ? ' auto' : ''}" dir="ltr">${arabicToImages(paperHTML(key)).replace(/class="pbreak keypage"/g, 'class="keypage" style="break-before:auto;page-break-before:auto"')}</div>`;
  const withKeyP = $('pvKey').checked; const N = PGN; const html = await bwS(mkHtml(withKeyP)); const htmlE = withKeyP ? await bwS(mkHtml(false)) : null;
  const measureOf = (H) => async (gz) => {
    const meas = document.createElement('div'); meas.className = 'pvmeasure'; meas.style.width = gz.iw + 'px'; meas.innerHTML = H; pgCmp(meas, gz); document.body.appendChild(meas);
    // لا ننتظر الصور أكثر من ٣ ثوانٍ (بعض متصفحات الجوال لا تُبلغ عن تحميل صور العنصر المخفي فتعلق المعاينة)
    const imgs = [...meas.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
    await Promise.race([Promise.all(imgs), new Promise((r) => setTimeout(r, 3000))]);
    if (seq !== PV_SEQ) { meas.remove(); return null; }
    try { negFix(meas); } catch (e) { console.error(e); }
    paginate(meas, gz.pageH);
    // هامش صغير: عبارة الختام أسفل الصفحة لا تفتح صفحة فارغة
    const n = Math.max(1, Math.ceil((meas.scrollHeight - 24) / gz.pageH)); if (coverOn()) covFixPages(meas, n, gz.pageH); const inner = meas.innerHTML; meas.remove();
    return { n, inner };
  };
  // حدّ الصفحات يخص الأسئلة فقط؛ صفحات نموذج الإجابة تُضاف بعدها ولا تُضغط
  let fit;
  if (htmlE) { const fe = await pgFit(g, N, measureOf(htmlE)); if (!fe) return; fit = await measureOf(html)(fe.gz); if (!fit) return; fit.gz = fe.gz; fit.ok = fe.ok; fit.nExam = fe.n; }
  else fit = await pgFit(g, N, measureOf(html));
  if (!fit) return;
  const { n, inner, gz } = fit;
  body.innerHTML = pgPagesHTML(inner, n, g, gz, (i) => (isMath() && !(i === 0 && coverOn()) ? `<div class="pgfr${isPrim() ? ' dbl' : ''}"></div>` : ''));
  $('pvCount').classList.toggle('bad', !!(N && fit && !fit.ok)); const pgT = (k) => (k === 1 ? 'صفحة واحدة' : k === 2 ? 'صفحتان' : k <= 10 ? `${k} صفحات` : `${k} صفحة`);
  $('pvCount').textContent = (fit.nExam != null ? `${pgT(fit.nExam)} للأسئلة + ${pgT(Math.max(1, n - fit.nExam))} للإجابات` : pgT(n)) + pgNote(fit, N);
  fitPreview();
}
function pvCovSync() { const e = $('pvCov'); if (e) e.value = CV.sel || ''; }
function openPreview() {
  if (!EXAM) return;
  $('pvKey').checked = $('withKey').checked; $('pvPages').value = String(PGN); pvCovSync();
  $('pv').classList.add('open'); document.body.style.overflow = 'hidden'; navSync();
  setSteps(3);
  $('pvTitle').textContent = 'معاينة الملف' + (FORMS.length > 1 ? ' — ' + FORM_LABEL[fLetter(EXAM)] : '');
  renderPreview();
}
function closePreview() { $('pv').classList.remove('open'); document.body.style.overflow = ''; setSteps(2); navSync(); }
window.addEventListener('resize', () => { if ($('pv').classList.contains('open')) fitPreview(); });

// ===================== التنزيل =====================
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
function fileBase() {
  const m = EXAM.meta; const fs = FORMS.length > 1 || fLetter(EXAM) !== 'A' ? exportForms().map((f) => FORM_FILE[fLetter(f)]).join('_') : '';
  return safeName(`اللغة الإنجليزية ${C[m.grade].grade || C[m.grade].name} الفصل ${m.term === '2' ? 'الثاني' : 'الأول'}${fs ? ' ' + fs : ''}${$('withKey').checked ? ' مع نموذج الإجابة' : ''}`);
}
// اسم الملف وعنوانه داخل الـPDF: «اسم المعلم - اسم الاختبار» (يظهر عند المشاركة بدل رابط blob الطويل)
const pdfLabel = (base) => { const t = safeName(((typeof EXAM !== 'undefined' && EXAM && EXAM.meta) || {}).teacher || ''); return t ? `${t} - ${base}` : base; };
const pdfMeta = (pdf, label) => { try { pdf.setProperties({ title: label, author: safeName(((EXAM && EXAM.meta) || {}).teacher || '') || undefined, creator: 'Mihak' }); } catch (e) {} };
const safeName = (t) => String(t).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
// مكتبة PDF تترك طبقة شفافة بحجم الشاشة (وحاوية ضخمة) فوق الصفحة بعد التصدير المخصّص: تحجب اللمس فتبدو الصفحة «متجمّدة»
function pdfCleanup() { try { document.querySelectorAll('.html2pdf__overlay, .html2pdf__container').forEach((e) => e.remove()); } catch (e) {} }
window.addEventListener('pageshow', () => { pdfCleanup(); try { busyBtns(false); } catch (e) {} });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pdfCleanup(); try { busyBtns(false); } catch (e) {} } });
function busyBtns(on) { for (const id of ['pdfBtn', 'docBtn', 'pvPdf', 'pvDoc', 'copyBtn', 'pvCopy']) $(id).disabled = on; }
// نسخ الورقة إلى الحافظة (بتنسيقها وصورها) للصقها في Word أو Google Docs أو غيرهما
async function copyExam() {
  if (!EXAM) return;
  const withKey = $('pv').classList.contains('open') ? $('pvKey').checked : $('withKey').checked;
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:210mm;background:#fff';
  holder.innerHTML = isMath() ? `<div class="msheet">${paperHTML(withKey)}</div>` : `<div class="sheet${isAuto() ? ' auto' : ''}" dir="ltr">${paperHTML(withKey)}</div>`;
  document.body.appendChild(holder);
  const css = [...document.querySelectorAll('style')].map((x) => x.textContent).join('\n');
  const html = `<html><head><meta charset="utf-8"><style>${css}</style></head><body>${holder.innerHTML}</body></html>`;
  const text = holder.innerText.replace(/\n{3,}/g, '\n\n');
  let ok = false;
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      ok = true;
    }
  } catch {}
  if (!ok) { // متصفحات أقدم: تحديد الورقة ونسخها
    try { const r = document.createRange(); r.selectNodeContents(holder); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ok = document.execCommand('copy'); sel.removeAllRanges(); } catch {}
  }
  holder.remove();
  toast(ok ? 'تم نسخ الاختبار — الصقه في Word أو Google Docs.' + (withKey ? ' (مع نموذج الإجابة)' : '') : 'تعذّر النسخ في هذا المتصفح — استخدم تنزيل Word.', 4000);
}
// يرسم نصاً عربياً على canvas (يدعم الاتجاه والتشكيل) ويعيده صورة بنفس حجم الخط
function arabicToImages(html) {
  const cache = {};
  return html.replace(/<span class="art( red)?">([^<]*)<\/span>/g, (m0, isRed, t) => {
    const key = t + (isRed ? '|r' : '');
    if (!cache[key]) {
      const fs = 40; const cv = document.createElement('canvas'); const cx = cv.getContext('2d');
      const font = `bold ${fs}px Arial, Tahoma, sans-serif`; cx.font = font;
      const w = Math.ceil(cx.measureText(t).width) + 8; cv.width = w; cv.height = Math.ceil(fs * 1.35);
      const c2 = cv.getContext('2d'); c2.font = font; c2.direction = 'rtl'; c2.textAlign = 'right'; c2.textBaseline = 'middle'; c2.fillStyle = isRed ? '#c00000' : '#000';
      c2.fillText(t, w - 4, cv.height / 2 + 1);
      cache[key] = { src: cv.toDataURL('image/png'), ratio: w / cv.height };
    }
    const c = cache[key];
    return `<img src="${c.src}" alt="" style="height:1.15em;width:${(1.15 * c.ratio).toFixed(2)}em;vertical-align:-0.22em">`;
  });
}
// تقسيم الصفحات: يمر على وحدات الورقة بالترتيب؛ أي وحدة (سؤال مع خياراته، كتلة توصيل/صور، عنوان مع أول فقرة)
// تعبر حدّ الصفحة تُنقل كاملة للصفحة التالية، وصفحة نموذج الإجابة تبدأ دائماً بصفحة جديدة.
function paginate(root, pageH) {
  const sel = '.keypage, .keep, .pi, table.at, table.xq, table.xr, .mqh, table.mq, table.mtf, .mes, .mend, .match, .passage, .box, .qhead, .ash, table.ak, .kmodel, .endsig, .pend, .pq, .pqh, table.ptf, .pfl, .pvs, .pwd';
  const base = () => root.getBoundingClientRect().top;
  root.querySelectorAll(sel).forEach((el) => {
    const r = el.getBoundingClientRect(); const b0 = base();
    const top = r.top - b0; let bot = r.bottom - b0; const rem = top % pageH;
    // عنوان السؤال لا يبقى وحده أسفل الصفحة: يُحسب مع أول كتلة بعده
    // (كل العناوين تلازم ما بعدها: إن لم تتسع أول كتلة تحتها في الصفحة انتقل العنوان معها)
    if (el.matches('.pqh, .mqh, .qhead, .ash')) {
      let nx = el.nextElementSibling;
      for (let k = 0; nx && k < 2; k++) {
        const nb = nx.getBoundingClientRect(); if (nb.bottom - b0 - top > pageH - 14) break;
        bot = Math.max(bot, nb.bottom - b0);
        if (!nx.matches('.xqt')) break; nx = nx.nextElementSibling;
      }
    }
    let pad = 0;
    if (el.classList.contains('keypage')) { if (rem > 14) pad = pageH - rem + 6; }
    else if (el.classList.contains('endsig') || el.classList.contains('mend') || el.classList.contains('pend')) { // أسفل الصفحة الحالية، أو أسفل التالية إن لم يتسع
      const gap = el.classList.contains('endsig') ? 14 : 18; // هامش أمان حتى لا تنتقل للصفحة التالية عند الطباعة
      let h = r.height + gap;
      if (rem < 40 && top > pageH / 2) { el.style.display = 'none'; return; } // وقعت وحدها في أول صفحة جديدة: تُحذف
      if (rem + h > pageH) { // لا تتسع: نضغطها في سطر واحد، فإن لم تتسع تُحذف بدل صفحة فيها هذا السطر وحده
        el.classList.add('cmp'); h = el.getBoundingClientRect().height + gap;
        if (rem + h > pageH) { el.style.display = 'none'; return; }
      }
      pad = pageH - rem - h;
    }
    else if (bot - top <= pageH - 6 && Math.floor(top / pageH) !== Math.floor((bot - 1) / pageH)) pad = pageH - rem + 6;
    if (pad > 0) { const d = document.createElement('div'); d.style.height = pad + 'px'; el.parentNode.insertBefore(d, el); }
  });
}
async function exportPDF() {
  if (!EXAM) return;
  if (isMathF(EXAM)) return mathPrint();
  busyBtns(true); toast('جارٍ تجهيز ملف PDF…', 8000);
  try {
    if (!window.html2pdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
    // فاصل صفحة نموذج الإجابة نضبطه بأنفسنا (مكتبة PDF تضيف صفحة فارغة إذا وقع الفاصل على حد الصفحة تماماً)
    let html = `<div class="sheet exp${isAuto() ? ' auto' : ''}" dir="ltr">${arabicToImages(exportHTML()).replace(/class="pbreak keypage"/g, 'class="keypage" style="break-before:auto;page-break-before:auto"')}</div>`;
    html = await bwS(html);
    let gp = await dxLevel(); if (!gp) gp = await pgPick(html, 0, true); // الحدّ يخص الأسئلة؛ الإجابات بحجمها الطبيعي
    const worker = window.html2pdf().set({
      margin: isAuto() ? [6, 7, 6, 7] : [8, 8, 8, 8], filename: fileBase() + '.pdf',
      image: { type: 'jpeg', quality: 0.95 }, html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: [] }, // نتولى الفواصل بأنفسنا (paginate) في مرور واحد مرتب
    }).from(html, 'string');
    let needPages = 0;
    // نوحّد ارتفاع الصفحة مع تقطيع الصورة (scale=2) حتى لا يتراكم فرق نصف بكسل في كل صفحة
    await worker.then(() => { const ps = worker.prop.pageSize; ps.inner.px.height = Math.floor(2 * ps.inner.px.width * ps.inner.ratio) / 2; });
    await worker.toContainer().get('container').then(async (c) => {
      // عرض الحاوية بعدد صحيح من البكسل = نفس العرض الذي تُقطَّع به الصفحات، فلا يتراكم انزياح بين الصفحات
      const w0 = worker.prop.pageSize.inner.px.width; const ratio = worker.prop.pageSize.inner.ratio;
      { // تحديد عدد الصفحات: ضغط المسافات ثم عرض أكبر قليلاً (يُصغَّر الخط عند الإخراج)
        pgCmp(c, gp); const Wv = gp.iw; c.style.width = Wv + 'px'; const pageH = Math.floor(2 * Wv * ratio) / 2;
        await pgImgs(c); paginate(c, pageH); needPages = Math.ceil((c.scrollHeight - 8) / pageH);
      }
      if (coverOn()) covFixPages(c, needPages, Math.floor(2 * gp.iw * ratio) / 2);
      // كل صفحة تُرسم في لوحة صغيرة مستقلة وتُحرَّر فوراً: لوحة واحدة كبيرة لكل الصفحات تتجاوز حدّ ذاكرة آيفون فتخرج الصفحات بيضاء
      if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      const SC = 2; const mg = isAuto() ? [6, 7, 6, 7] : [8, 8, 8, 8]; const mm = 96 / 25.4;
      const Wv = gp.iw; const pageH = Math.floor(2 * Wv * ratio) / 2;
      const PW = Math.round(210 * mm * SC), PH = Math.round(297 * mm * SC);
      const ox = Math.round(mg[3] * mm * SC), oy = Math.round(mg[0] * mm * SC);
      const w = Math.round((210 - mg[1] - mg[3]) * mm * SC), h = Math.round((297 - mg[0] - mg[2]) * mm * SC);
      const fi = footPNG(); const fh = Math.min(3.2, mg[2] - 1.6);
      let pdf = null;
      for (let i = 0; i < needPages; i++) {
        const strip = await window.html2canvas(c, { scale: SC, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, x: 0, y: i * pageH, width: Wv, height: pageH, windowWidth: Math.max(window.innerWidth, Wv + 40), windowHeight: Math.ceil(pageH * (needPages + 2)) });
        const pg = document.createElement('canvas'); pg.width = PW; pg.height = PH; const cx = pg.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, PW, PH); cx.drawImage(strip, 0, 0, strip.width, strip.height, ox, oy, w, h);
        strip.width = strip.height = 0;
        const img = pg.toDataURL('image/jpeg', 0.95); pg.width = pg.height = 0;
        if (!pdf) { pdf = await window.html2pdf().set({ margin: 0, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from('<div style="width:10px;height:10px"></div>', 'string').toPdf().get('pdf'); while (pdf.internal.getNumberOfPages() > 1) pdf.deletePage(pdf.internal.getNumberOfPages()); }
        else pdf.addPage('a4', 'portrait');
        pdf.addImage(img, 'JPEG', 0, 0, 210, 297);
        if (fi) pdf.addImage(fi, 'PNG', (210 - fh * 22.5) / 2, 297 - mg[2] + 0.9, fh * 22.5, fh);
      }
      { const lb = pdfLabel(fileBase()); pdfMeta(pdf, lb); pdf.save(lb + '.pdf'); }
    });
    toast('تم تنزيل ملف PDF.');
  } catch { toast('تعذّر إنشاء ملف PDF.', 5000); }
  finally { busyBtns(false); pdfCleanup(); }
}


// ===================== إدارة التعليم: يكتب المستخدم المدينة فقط =====================
// المناطق: «الإدارة العامة للتعليم بمنطقة …»، والمحافظات: «… بمحافظة …»، وبالإنجليزي «Education Directorate in …»
const DIR_PLACES = [
  ['Riyadh', 'الرياض', 'r', 'riyadh riyad الرياض رياض'], ['Makkah', 'مكة المكرمة', 'r', 'makkah makka mecca mekkah مكة مكه المكرمة'],
  ['Madinah', 'المدينة المنورة', 'r', 'madinah madina medina almadinah المدينة المنورة'], ['Eastern Province', 'المنطقة الشرقية', 'e', 'eastern eastern province sharqiyah dammam الشرقية الدمام'],
  ['Qassim', 'القصيم', 'r', 'qassim qaseem gassim القصيم'], ['Asir', 'عسير', 'r', 'asir aseer abha عسير أبها ابها'], ['Tabuk', 'تبوك', 'r', 'tabuk tabouk تبوك'],
  ['Hail', 'حائل', 'r', "hail ha'il haeel حائل حايل"], ['Northern Borders', 'الحدود الشمالية', 'r', 'northern borders arar الحدود الشمالية عرعر'], ['Jazan', 'جازان', 'r', 'jazan jizan gizan جازان جيزان'],
  ['Najran', 'نجران', 'r', 'najran نجران'], ['Al-Baha', 'الباحة', 'r', 'baha albaha الباحة'], ['Al-Jouf', 'الجوف', 'r', 'jouf aljouf jawf الجوف'],
  ['Jeddah', 'جدة', 'g', 'jeddah jedda jiddah jidda جدة جده'], ['Taif', 'الطائف', 'g', 'taif altaif الطائف طائف'], ['Al-Ahsa', 'الأحساء', 'g', 'ahsa alahsa hasa alhasa الأحساء الاحساء'],
  ['Hafr Al-Batin', 'حفر الباطن', 'g', 'hafr albatin hafr al batin حفر الباطن'], ['Al-Kharj', 'الخرج', 'g', 'kharj alkharj الخرج'], ['Al-Qunfudhah', 'القنفذة', 'g', 'qunfudhah qunfudah القنفذة'],
  ['Bisha', 'بيشة', 'g', 'bisha bishah بيشة'], ['Al-Qurayyat', 'القريات', 'g', 'qurayyat alqurayyat القريات'], ['Al-Majmaah', 'المجمعة', 'g', 'majmaah almajmaah المجمعة'],
  ['Shaqra', 'شقراء', 'g', 'shaqra شقراء'], ['Wadi Al-Dawasir', 'وادي الدواسر', 'g', 'wadi aldawasir dawasir وادي الدواسر'], ['Al-Zulfi', 'الزلفي', 'g', 'zulfi alzulfi الزلفي'],
  ['Al-Mikhwah', 'المخواة', 'g', 'mikhwah المخواة'], ['Muhayil', 'محايل', 'g', 'muhayil mahayel محايل'], ['Sabya', 'صبيا', 'g', 'sabya صبيا'], ['Yanbu', 'ينبع', 'g', 'yanbu ينبع'],
  ['Al-Laith', 'الليث', 'g', 'laith allaith الليث'], ['Rabigh', 'رابغ', 'g', 'rabigh رابغ'], ['Unaizah', 'عنيزة', 'g', 'unaizah onaizah عنيزة'], ['Al-Rass', 'الرس', 'g', 'rass alrass الرس'],
];
const dirNorm = (v) => String(v || '').toLowerCase().replace(/[ًٌٍَُِّْـ]/g, '').replace(/^(al[-\s]?|the\s+)/, '').replace(/[-']/g, ' ').replace(/\s+/g, ' ').trim();
function dirCity(v) {
  return String(v || '').trim()
    .replace(/^(the\s+)?(general\s+)?(administration|directorate)\s+(of\s+)?(education\s+)?(in|of|at)\s+/i, '').replace(/^education\s+(directorate|department|office)\s+(in|of|at)\s+/i, '')
    .replace(/^(الإدارة العامة للتعليم|الادارة العامة للتعليم|إدارة التعليم|ادارة التعليم|إدارة تعليم|ادارة تعليم)\s*/, '').replace(/^(في\s+)?(بمنطقة|بمحافظة|منطقة|محافظة|ب)\s*/, '').replace(/^في\s+/, '').trim();
}
function dirPlace(city) {
  const n = dirNorm(city); if (!n) return null;
  return DIR_PLACES.find(([en, ar, k, al]) => dirNorm(en) === n || dirNorm(ar) === n || al.split(' ').some((a) => dirNorm(a) === n) || al.includes(n) && n.length > 3) || null;
}
function dirPhrase(city, subj) {
  city = String(city || '').trim(); if (!city) return '';
  const p = dirPlace(city);
  if (subj === 'math' || subj === 'ar' || subj === 'sc') { // ورقة عربية: لا كلمة إنجليزية في الرأس
    if (!p) return /[؀-ۿ]/.test(city) ? 'إدارة التعليم في ' + (/^(ال|منطقة|محافظة)/.test(city) ? '' : 'منطقة ') + city : '';
    return 'إدارة التعليم في ' + (p[2] === 'e' ? p[1] : p[2] === 'g' ? 'محافظة ' + p[1] : 'منطقة ' + p[1]);
  }
  return 'Education Directorate in ' + (p ? p[0] : city);
}
function dirUI() {
  const c = dirCity($('directorate').value); const el = $('dirPrev'); if (!el) return;
  const ph = dirPhrase(c, prefs().subject);
  el.textContent = c && ph !== $('directorate').value.trim() ? 'في الورقة: ' + ph : '';
}

// ===================== التذكير والتأنيث =====================
// صيغة الورقة تتبع المعلم/المعلمة (في المدارس السعودية الطلاب من جنس المعلم): تُكتشف تلقائياً من اسم المعلم أو المدرسة،
// ويمكن تغييرها يدوياً. لا تُغيَّر إلا عبارات القالب (اسم الطالب، المصحح، معلم المادة…)، لا نصوص الأسئلة.
const F_AR = new Set('نورة نوره سارة ساره فاطمة فاطمه مريم عائشة عايشة خديجة هند ريم ليلى ليلي هدى منى سلمى أمل امل أسماء اسماء شهد جود لمى لما رهف دانة دانه غادة هيفاء وفاء نجلاء عبير مها منيرة لطيفة حصة الجوهرة جواهر بشرى رنا رنيم روان ريما رزان شيماء عفاف ابتسام انتصار تهاني تهانى حنان حلا دلال رحاب سميرة سعاد صفاء فوزية مشاعل نوف هيا وعد أريج اريج بدور ندى نوال سحر سلوى عهود مرام منال هالة أماني اماني خلود أبرار ابرار أفنان افنان ميار شذى غدير لولوة رقية سمية زينب حياة جميلة نادية نجود ديما غلا جنى العنود عنود البندري موضي نجد بسمة هاجر آمنة امنة أروى اروى'.split(' '));
const F_LAT = new Set('noura nourah nora norah sarah sara fatima fatimah maryam mariam aisha aysha khadija khadijah hind reem layla laila leila huda hoda muna mona salma amal asma asmaa shahad joud jood lama rahaf dana ghada haifa wafa najla abeer maha munira muneera latifa hessa jawaher bushra rana raneem rawan rima reema razan shaima afaf ibtisam tahani hanan hala dalal rehab samira suad safa fawzia mashael nouf haya waad areej budoor nada nawal sahar salwa ohoud maram manal amani kholoud abrar afnan mayar shatha ghadeer ruqaya sumaya zainab zaynab hayat jamila nadia nujood lulwa deema dima ghala jana anoud alanoud bandari modhi hajar amna arwa'.split(' '));
const M_TA = new Set('حمزة اسامة أسامة طلحة عبيدة معاوية عروة قتيبة عكرمة حذيفة جبلة'.split(' '));
function detectGender(teacher, school) {
  const t = String(teacher || '').trim(); const sc = String(school || '');
  if (/بنات|girls/i.test(sc)) return { g: 'f', why: 'من اسم المدرسة' };
  if (/بنين|boys/i.test(sc)) return { g: 'm', why: 'من اسم المدرسة' };
  if (/^(ms|mrs|miss)\b/i.test(t) || /^(الأستاذة|الاستاذة|المعلمة|أ\.?\s*\/?\s*ة)/.test(t)) return { g: 'f', why: 'من لقب المعلمة' };
  if (/^mr\b/i.test(t) || /^(الأستاذ|الاستاذ|المعلم)\s/.test(t)) return { g: 'm', why: 'من لقب المعلم' };
  const first = t.replace(/^(ms|mrs|miss|mr|dr|teacher|t)\.?\s+/i, '').replace(/^(أ|د)\.?\s*\/?\s*/, '').split(/\s+/)[0] || '';
  if (!first) return null;
  if (F_AR.has(first) || F_LAT.has(first.toLowerCase())) return { g: 'f', why: 'من اسم المعلمة' };
  if (/[؀-ۿ]/.test(first)) return /ة$/.test(first) && !M_TA.has(first) ? { g: 'f', why: 'من اسم المعلمة' } : { g: 'm', why: 'من اسم المعلم' };
  return { g: 'm', why: 'من اسم المعلم' };
}
function setGender(g, man) {
  $('gender').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === g));
  if (man != null) $('gender').dataset.man = man ? '1' : '';
  if (EXAM) { FORMS.forEach((f) => { f.meta.gender = g; }); saveDraft(); if ($('pv').classList.contains('open')) renderPreview(); }
}
function genderAuto() {
  const d = detectGender($('teacher').value, $('school').value); const man = $('gender').dataset.man === '1';
  if (!man && d) setGender(d.g);
  const g = document.querySelector('#gender .on')?.dataset.v || 'm';
  $('genderHint').textContent = man ? 'اخترتها يدوياً.' : d ? `حُدِّدت تلقائياً ${d.why}: ${g === 'f' ? 'معلمة وطالبات' : 'معلم وطلاب'} — يمكنك تغييرها.` : 'تُحدَّد تلقائياً من اسم المعلم/ة أو المدرسة، ويمكنك تغييرها.';
}
const GZ = [[/عزيزي الطالب(?!ة)/g, 'عزيزتي الطالبة'], [/اسم الطالب(?![ةا])/g, 'اسم الطالبة'], [/المصحح(?!ة)/g, 'المصححة'], [/المراجع(?![ةي])/g, 'المراجعة'], [/المدقق(?!ة)/g, 'المدققة'], [/توقيعه(?!ا)/g, 'توقيعها'], [/معلم المادة/g, 'معلمة المادة'], [/المعلم:/g, 'المعلمة:'], [/استعن بالله ثم أجب/g, 'استعيني بالله ثم أجيبي'], [/تأكد من/g, 'تأكدي من'], [/أجب عن/g, 'أجيبي عن'], [/أجب عمّا/g, 'أجيبي عمّا'], [/يا أبطال/g, 'يا بطلات']];
const isFemF = (f) => !!(f && f.meta && f.meta.gender === 'f');
const gz = (t) => (isFemF(EXAM) && typeof t === 'string' ? GZ.reduce((x, [a, b]) => x.replace(a, b), t) : t);
// Word: نسخة من مكتبة docx يمر فيها كل نص بالتأنيث عند الحاجة
// lv: مستوى الضغط لتحديد عدد الصفحات (تقريبي في Word): نصغّر الخط والمسافات بنسبة المستوى
async function dxLevel() {
  try {
    const pt = exportParts()[0]; const h = withForm(pt.f, () => bodyOf(pt.ka));
    const html = isMathF(pt.f) ? `<div class="msheet${isPrimF(pt.f) ? ' prim' : ''}">${h}</div>` : `<div class="sheet exp${isAuto() ? ' auto' : ''}" dir="ltr">${arabicToImages(h)}</div>`;
    return await pgPick(html, PGN);
  } catch (e) { console.error(e); return null; }
}
function gzDocx(lv) {
  const D0 = window.docx; const B = D0.TextRun; const P0 = D0.Paragraph;
  const z = lv && lv.z < 1 ? lv.z : 1; const cm = lv && lv.cmp ? 1 : 0; const sf = z * (cm ? 0.78 : 1); const lf = cm ? 0.92 : 1;
  const sz = (o) => (o && typeof o.size === 'number' && z < 1 ? { ...o, size: Math.max(14, Math.round(o.size * z)) } : o);
  class GTextRun extends B { constructor(o) { super(typeof o === 'string' ? gz(o) : o && typeof o.text === 'string' ? sz({ ...o, text: gz(o.text) }) : sz(o)); } }
  const out = Object.assign({}, D0, { TextRun: GTextRun });
  if (cm || z < 1) {
    class GPara extends P0 { constructor(o) { if (o && o.spacing) { const sp = { ...o.spacing }; if (typeof sp.before === 'number') sp.before = Math.round(sp.before * sf); if (typeof sp.after === 'number') sp.after = Math.round(sp.after * sf); if (typeof sp.line === 'number' && sp.line > 240) sp.line = Math.max(240, Math.round(sp.line * lf)); o = { ...o, spacing: sp }; } super(o); } }
    out.Paragraph = GPara;
  }
  return out;
}

// ===================== الإنجليزي الابتدائي (Top Goal): نموذجا الأسئلة الأولية =====================
// نموذج ١ (pA): أسئلة عامة (توصيل) · تعبير موجّه بكلمات مساعدة + ترتيب كلمات + أضداد · قراءة جمل وصور + إكمال من صندوق ·
//               قواعد (اختيار من ثلاثة) · مفردات (كلمات تحت الصور) · إملاء (حروف ناقصة من صندوق)
// نموذج ٢ (pB): أسئلة عامة · إكمال فقرة من صندوق · قراءة جمل وصور + نص قصير وسؤالان · قواعد · مفردات (صور + تعريفات) ·
//               إملاء (اختيار الحرف الناقص من حرفين، ½ لكل فقرة)
const isPEnT = (t) => t === 'pA' || t === 'pB' || t === 'pC' || t === 'pW';
const isG34 = (g) => g === 'wc1' || g === 'wc2' || g === 'wc3' || g === 'tg1' || g === 'tg2' || g === 'tg3'; // الأول والثاني والثالث (We Can!) والرابع والخامس والسادس (Top Goal) الابتدائي
const isPEnF = (f) => !!f && !isMathF(f) && isPEnT(f.meta && f.meta.tmpl);
const isPEn = () => (EXAM ? isPEnF(EXAM) : prefs().subject !== 'math' && isPEnT(prefs().tmpl));
const opts3 = (t) => t === 'auto' || t === 'per' || isPEnT(t);
const isPrimG = (g) => !!(C[g] && C[g].primary);
const PE_GENRES = ['a recipe', 'an e-mail', 'an invitation card', 'an advertisement', 'a school notice', 'a restaurant menu'];
const PE_SECS = ['pread', 'pcomp', 'pgram', 'pvoc', 'pspell'];
const PE_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const PE_QS = ['General Questions', 'Guided Composition', 'Reading Short Sentences', 'Grammar', 'Vocabulary', 'Orthography'];
const PE_MK = [7, 7, 7, 7, 7, 5];
const peItems = (f) => [...wsImgsOf(f), ...(f.vocab || []), ...(f.spelling || []), ...((f.prim && f.prim.ps) || []), ...((f.prim && f.prim.pf) || [])];

// كلمات الصور: الأولوية لما له صورة في المكتبة، ثم المحسوس، ثم بقية الكلمات
// صفات مجرّدة (small/big/tall…): صورتها رمزية (فأر للصغير مثلاً) فلا تصلح لسؤال «اكتب الكلمة تحت الصورة» عدا كتب We Can
const PIC_ABS = new Set(['small', 'big', 'tall', 'short', 'long', 'sad', 'happy', 'hot', 'cold', 'quiet', 'noisy', 'strong', 'weak', 'new', 'old', 'fast', 'slow', 'heavy', 'light', 'clean', 'dirty', 'large', 'little', 'young', 'full', 'empty']);
let PIC_GRADE = '';
const picW = (w) => !!libImg(w) && (/^wc/.test(PIC_GRADE) || !PIC_ABS.has(String(w).toLowerCase()));
function pePickWords(units, n, used, filt) {
  const ok = (w) => !used.has(w.toLowerCase()) && (!filt || filt(w));
  const tiers = [picW, (w) => PICTURABLE.has(w.toLowerCase()), () => true];
  let out = [];
  for (const t of tiers) { if (out.length >= n) break; out = out.concat(roundRobin(units, (u) => u.vocab.filter((w) => ok(w) && t(w)), n - out.length, used)); }
  return out;
}
function buildBlueprintPE(units, p, exclude) {
  PIC_GRADE = p.grade;
  const PC = p.tmpl === 'pC'; const A = p.tmpl === 'pA' || PC;
  const used = new Set((exclude || []).map((x) => String(x).toLowerCase()));
  const recent = recentWords(p.grade);
  const pick = (n, filt) => {
    const soft = new Set([...used, ...recent]);
    let a = pePickWords(units, n, soft, filt); a.forEach((x) => used.add(x.target.toLowerCase()));
    if (a.length < n) a = a.concat(pePickWords(units, n - a.length, used, filt));
    if (a.length < n) a = a.concat(pePickWords(C[p.grade].units, n - a.length, used, filt));
    return a;
  };
  const grammar = [...roundRobin(units, (u) => u.grammar, 7).map((s) => ({ ...s, kind: 'mcq' })), ...(A ? roundRobin(units, (u) => u.grammar, 2).map((s) => ({ ...s, kind: 'do' })) : [])];
  const nQA = 7; // رسمي: ٧
  const vocab = [...pick(A ? 7 : 5).map((s) => ({ ...s, kind: 'picture' })), ...(A ? [] : pick(2).map((s) => ({ ...s, kind: 'match' })))];
  const spelling = pick(A ? 5 : 10, (w) => /^[a-z]{3,10}$/i.test(w)).map((s) => ({ ...s, kind: 'spell' }));
  const qa = roundRobin(units, (u) => [`a simple question about the theme of Unit ${u.u} "${u.title}" (e.g. favourite things, jobs, family, food, hobbies)`], nQA).map((s) => ({ ...s, kind: 'qa' }));
  const ps = pick(PC ? 3 : A ? 4 : 5).map((s) => ({ ...s, kind: 'picsent' }));
  const pf = A ? pick(PC ? 4 : 3).map((s) => ({ ...s, kind: 'picfill' })) : [];
  const u0 = units[0];
  const opp = A && !PC ? [1, 2].map((k) => ({ kind: 'opp', unit: u0.u, unitTitle: u0.title, target: k === 1 ? 'a common everyday adjective (feelings or size) and its opposite' : 'a different common adjective (from the units if possible) and its opposite', words: shuffle(u0.vocab) })) : [];
  const tu = shuffle(units)[0];
  const text = A ? [] : [{ kind: 'text', unit: tu.u, unitTitle: tu.title, target: `${shuffle(PE_GENRES)[0]} related to the theme "${tu.title}"`, words: shuffle(tu.vocab) }];
  const lastC = new Set(histFor(p.grade).slice(0, 2).map((h) => h.cu));
  const cu = shuffle(units).sort((a, b) => (lastC.has(a.u) ? 1 : 0) - (lastC.has(b.u) ? 1 : 0))[0];
  const composition = { kind: 'composition', unit: cu.u, unitTitle: cu.title, target: PC ? `a short paragraph on a simple topic from the theme "${cu.title}" (a title like "My Favourite Sports" or "My Family")` : A ? `a short paragraph about yourself and your life (linked to the theme "${cu.title}")` : cu.writing, words: shuffle(cu.vocab) };
  return { grammar, vocab, spelling, composition, reading: null, prim: [...qa, ...ps, ...pf, ...opp, ...text] };
}
// حرف ناقص تختاره الأداة (لا الذكاء الاصطناعي)، وبديل متشابه لنموذج ٢
function peSpell(spec) {
  const w = String(spec.word || spec.target || '');
  let g = gapWord(w);
  if (!g) { const pos = Math.min(1, w.length - 1); g = { gapped: w.slice(0, pos) + '_' + w.slice(pos + 1), choices: [w[pos], 'e'], ans: 0 }; }
  const letter = g.choices[g.ans]; const alt = g.choices.find((c, j) => j !== g.ans) || 'e';
  const img = spec.img && !spec.lib ? spec.img : libImg(w);
  return { ...spec, word: w, gapped: g.gapped, letter: letter.toLowerCase(), alt: alt.toLowerCase(), altFirst: Math.random() < 0.5, img, lib: !!img && !(spec.img && !spec.lib), warn: false };
}
function peRearr(it) {
  if (!it || it.kind !== 'do') return it;
  const ans = norm(it.answer); const w = ans.replace(/[.?!]+$/, '').split(' ').filter(Boolean);
  if (w.length < 3) return { ...it, chunks: w, instruction: 'Rearrange' };
  const k = Math.min(5, Math.max(3, Math.ceil(w.length / 2))); const per = Math.ceil(w.length / k);
  const ch = []; for (let i = 0; i < w.length; i += per) ch.push(w.slice(i, i + per).join(' '));
  let sh = shuffle(ch); for (let t = 0; t < 6 && sh.join('|') === ch.join('|'); t++) sh = shuffle(ch);
  return { ...it, chunks: sh, instruction: 'Rearrange', answer: ans };
}
function normPE(raw, spec) {
  const r = raw || {};
  if (spec.kind === 'qa') return { ...spec, q: norm(r.q), a: norm(r.a), warn: !r.q || !r.a };
  if (spec.kind === 'picsent') {
    const right = norm(r.right); const wrong = norm(r.wrong); const ans = Math.random() < 0.5 ? 0 : 1; const img = libImg(spec.target);
    return { ...spec, word: spec.target, sents: ans === 0 ? [right, wrong] : [wrong, right], ans, img, lib: !!img, warn: !right || !wrong };
  }
  if (spec.kind === 'picfill') {
    let s = norm(r.s).replace(/_{2,}|\.{4,}|…+/g, '____'); const img = libImg(spec.target);
    if (!/____/.test(s)) { const re = new RegExp('\\b' + spec.target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'); if (re.test(s)) s = s.replace(re, '____'); }
    return { ...spec, word: spec.target, s, img, lib: !!img, warn: !/____/.test(s) };
  }
  if (spec.kind === 'opp') return { ...spec, word: norm(r.word), opposite: norm(r.opposite), warn: !r.word || !r.opposite };
  if (spec.kind === 'text') {
    const mcq = (Array.isArray(r.mcq) ? r.mcq : []).slice(0, 2).map((q) => normMCQ({ q: q && q.q, options: q && q.options, answer: q && q.answer }, {}, 3));
    return { ...spec, title: norm(r.title), lines: (Array.isArray(r.lines) ? r.lines : []).map(norm).filter(Boolean).slice(0, 12), mcq, warn: mcq.length < 2 || mcq.some((x) => x.warn) };
  }
  return { ...spec };
}
function peSplit(list) {
  const by = (k) => list.filter((x) => x.kind === k);
  return { qa: by('qa'), ps: by('picsent'), pf: by('picfill'), opp: by('opp'), text: by('text')[0] || null };
}
// ترتيب الصناديق والتوصيل يُثبَّت مرة واحدة (حتى لا يتغير بين المعاينة والتنزيل)
function peOrders(f, force) {
  if (!f.prim) f.prim = { qa: [], ps: [], pf: [], opp: [], text: null };
  const o = f.pe = force ? {} : (f.pe || {}); const P = f.prim;
  const perm = (n) => { let a = shuffle([...Array(n).keys()]); for (let t = 0; t < 5 && n > 2 && a.some((x, i) => x === i); t++) a = shuffle([...Array(n).keys()]); return a; };
  if (!o.qa || o.qa.length !== P.qa.length) o.qa = perm(P.qa.length);
  const pics = (f.vocab || []).filter((x) => x.kind === 'picture');
  if (!o.vb || o.vb.length !== pics.length) o.vb = perm(pics.length);
  const pool = (f.meta && C[f.meta.grade] ? C[f.meta.grade].units.filter((u) => (f.meta.units || []).includes(u.u)).flatMap((u) => u.vocab) : []).filter((w) => /^[a-z]{3,}$/i.test(w));
  const usedW = new Set([...peItems(f).map((x) => String(x.word || x.target || '').toLowerCase())]);
  const extra = () => shuffle(pool).find((w) => !usedW.has(w.toLowerCase())) || 'water';
  if (P.pf.length && (!o.pfBox || o.pfBox.length !== P.pf.length + 1)) { o.pfX = extra(); o.pfBox = perm(P.pf.length + 1); }
  const defs = (f.vocab || []).filter((x) => x.kind === 'match');
  if (defs.length && (!o.dBox || o.dBox.length !== defs.length + 1)) { o.dX = extra(); o.dBox = perm(defs.length + 1); }
  if (!o.sp || o.sp.length !== (f.spelling || []).length) o.sp = perm((f.spelling || []).length);
  const c = f.composition;
  if (c && c.mode === 'wordbox' && (!o.cb || o.cb.length !== (c.answers || []).length)) o.cb = perm((c.answers || []).length);
  return o;
}

async function runPE(ex, bp, units, avoid, onProg) {
  const p = ex.meta; const A = p.tmpl === 'pA' || p.tmpl === 'pC';
  GEN_META = p;
  const av = (k) => (avoid && avoid[k] && avoid[k].length ? { avoid: avoid[k] } : {});
  const st = { pread: '', pcomp: '', pgram: '', pvoc: '', pspell: '' }; onProg && onProg(st);
  const jobs = {
    pread: () => callSection('prim', bp.prim, av('prim'), p).then((r) => { ex.prim = peSplit(bp.prim.map((s, i) => normPE((r.items || [])[i], s))); }),
    pcomp: () => callSection('composition', [bp.composition], { mode: A ? 'words' : 'wordbox', nwords: A ? 5 : 0, nblanks: 7, ...av('composition') }, p).then((r) => { ex.composition = normComposition(r.data, bp.composition); if (p.tmpl === 'pC' && ex.composition && ex.composition.words) ex.composition.words = ex.composition.words.slice(0, 5); }),
    pgram: () => callSection('grammar', bp.grammar, av('grammar'), p).then((r) => checkGrammar(bp.grammar.map((s, i) => normGrammar((r.items || [])[i], s)), p, () => { st.pgram = 'rev'; onProg && onProg(st); })).then((l) => { ex.grammar = l.map(peRearr); }),
    pvoc: async () => {
      const m = bp.vocab.filter((x) => x.kind === 'match'); let got = [];
      if (m.length) { const r = await callSection('vocab', m, av('vocab'), p); got = m.map((s, i) => normVocab((r.items || [])[i], s)); }
      ex.vocab = bp.vocab.map((s) => (s.kind === 'match' ? got.shift() : normVocab(null, s)));
    },
    pspell: async () => { ex.spelling = bp.spelling.map(peSpell); },
  };
  const errors = [];
  await Promise.all(Object.entries(jobs).map(async ([k, fn]) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try { await fn(); st[k] = 'ok'; onProg && onProg(st); return; } catch (e) { if (attempt === 1) { st[k] = 'err'; onProg && onProg(st); errors.push(e.message); } }
    }
  }));
  peOrders(ex, true);
  GEN_META = null;
  return errors;
}
async function peRegen(section, idx) {
  const p = EXAM.meta; const A = p.tmpl === 'pA' || p.tmpl === 'pC'; const units = C[p.grade].units.filter((u) => p.units.includes(u.u));
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"], .pc[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host);
  const spec = ({ kind, unit, unitTitle, target, words }) => ({ kind, unit, unitTitle, target, words });
  const keepImg = (n, o) => (o && o.img && !o.lib ? { ...n, img: o.img, lib: false } : n);
  try {
    GEN_META = p;
    if (section === 'composition') {
      const cur = EXAM.composition; const s = cur ? spec(cur) : buildBlueprintPE(units, p).composition;
      const r = await callSection('composition', [s], { mode: A ? 'words' : 'wordbox', nwords: A ? 5 : 0, nblanks: 7 }, p);
      EXAM.composition = normComposition(r.data, s);
      if (p.tmpl === 'pC' && EXAM.composition && EXAM.composition.words) EXAM.composition.words = EXAM.composition.words.slice(0, 5);
    } else if (section === 'prim') {
      const P = EXAM.prim; const flat = [...P.qa, ...P.ps, ...P.pf, ...P.opp, ...(P.text ? [P.text] : [])];
      const list = flat.length ? flat : buildBlueprintPE(units, p).prim;
      const which = idx == null ? list.map((_, i) => i) : [idx];
      const r = await callSection('prim', which.map((i) => spec(list[i])), {}, p);
      which.forEach((i, j) => { list[i] = keepImg(normPE((r.items || [])[j], spec(list[i])), list[i]); });
      EXAM.prim = peSplit(list);
    } else if (section === 'spelling') {
      if (idx == null) EXAM.spelling = EXAM.spelling.map((x) => peSpell(x)); else EXAM.spelling[idx] = peSpell(EXAM.spelling[idx]);
    } else if (section === 'grammar') {
      const which = idx == null ? EXAM.grammar.map((_, i) => i) : [idx];
      const specs = which.map((i) => spec(EXAM.grammar[i]));
      const r = await callSection('grammar', specs, {}, p);
      const fresh = (await checkGrammar(specs.map((s, j) => normGrammar((r.items || [])[j], s)), p)).map(peRearr);
      which.forEach((i, j) => { EXAM.grammar[i] = fresh[j]; });
    } else if (section === 'vocab') {
      const which = idx == null ? EXAM.vocab.map((_, i) => i) : [idx];
      const m = which.filter((i) => EXAM.vocab[i].kind === 'match');
      if (m.length) { const r = await callSection('vocab', m.map((i) => spec(EXAM.vocab[i])), {}, p); m.forEach((i, j) => { EXAM.vocab[i] = normVocab((r.items || [])[j], spec(EXAM.vocab[i])); }); }
      if (idx == null) { // صور جديدة: كلمات أخرى
        const bp = buildBlueprintPE(units, p, EXAM.vocab.map((x) => x.word));
        let k = 0; EXAM.vocab = EXAM.vocab.map((x) => (x.kind === 'picture' ? normVocab(null, bp.vocab[k++] || x) : x));
      }
    }
    GEN_META = null;
    peOrders(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { GEN_META = null; toast(e.message); host?.classList.remove('busy'); }
}

// ---------- التحرير ----------
function pePicTile(sec, i, path, it, extra) {
  return `<div class="pc" data-sec="${sec}" data-i="${i}" data-path="${path}">
    <div class="drop" data-pic="${path}" title="اضغط لاختيار صورة">${it.img ? `<span class="done">${it.lib ? 'من المكتبة' : '✓'}</span><img src="${it.img}" alt="">` : `${UP_SVG}<span class="w">${esc(it.word)}</span><span class="lbl">اضغط لاختيار صورة</span>`}</div>
    <div class="meta"><span class="lbl">الكلمة / الصورة</span>${inp(`${path}.word`, it.word, 'word')}${extra || ''}
      <div class="row">${it.img ? `<button class="btn sec sm" data-pic="${path}">تغيير</button><button class="btn sec sm" data-delpic="${path}">حذف</button>` : `<button class="btn sm" data-pic="${path}">رفع صورة</button>`}${rbtn(sec, i)}</div></div></div>`;
}
function peEditor() {
  if (EXAM.meta.tmpl === 'pW') return wsEditor();
  const E = EXAM; const PC = E.meta.tmpl === 'pC'; const A = E.meta.tmpl === 'pA' || PC; const MK = PC ? PC_MK : PE_MK; const P = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null };
  peOrders(E);
  const none = '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>';
  let h = '';
  // ١ الأسئلة العامة
  let q1 = P.qa.length ? `<div class="sub">توصيل السؤال بإجابته (تُخلط الإجابات تلقائياً في الورقة${PC ? '، وتُرقَّم A–G' : ''})</div>` : none;
  P.qa.forEach((it, i) => { q1 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="prim" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('prim', i)}</div><div class="two"><div>${inp(`prim.qa.${i}.q`, it.q, 'Question')}</div><div>${inp(`prim.qa.${i}.a`, it.a, 'Answer')}</div></div></div>`; });
  h += secCard('prim', 'السؤال الأول — General Questions', MK[0], q1);
  // ٢ التعبير الموجّه
  const c = E.composition; let q2 = '';
  if (!c) q2 = none;
  else if (c.mode === 'words') q2 = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><label class="f">أ) Write a short paragraph about (…)${inp('composition.title', c.title)}</label>
      <label class="f" style="margin-top:6px">الكلمات المساعدة (افصل بينها بفاصلة)<input type="text" class="en" data-words="1" value="${esc((c.words || []).join(', '))}"></label>
      <label class="f" style="margin-top:6px">نموذج إجابة (في نموذج الإجابة فقط)${area('composition.model', c.model, 3)}</label>`;
  else q2 = `<div class="row" style="margin-bottom:6px">${tagOf(c)}</div><label class="f">عنوان الفقرة${inp('composition.title', c.title)}</label><label class="f" style="margin-top:8px">الفقرة (الفراغ = ____)${area('composition.paragraph', c.paragraph, 4)}</label><div class="sub">كلمات الصندوق (بترتيب الفراغات)</div><div class="opts">${(c.answers || []).map((a, i) => `<label class="opt"><span class="muted">${i + 1}</span>${inp(`composition.answers.${i}`, a)}</label>`).join('')}</div>`;
  if (A) {
    q2 += '<div class="sub">ب) رتّب الكلمات (تُقسَّم الجملة الصحيحة وتُخلط تلقائياً)</div>';
    E.grammar.forEach((it, i) => { if (it.kind === 'do') q2 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div><div class="en" dir="ltr" style="padding:4px 2px;font-weight:600">${esc((it.chunks || []).join(' – '))}</div><div><span class="muted">الجملة الصحيحة:</span> ${inp(`grammar.${i}.answer`, it.answer, 'Answer')}</div></div>`; });
    q2 += '<div class="sub">ج) اكتب الضد</div>';
    P.opp.forEach((it, i) => { const gi = P.qa.length + P.ps.length + P.pf.length + i; q2 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="prim" data-i="${gi}"><div class="it-h"><span></span>${rbtn('prim', gi)}</div><div class="two"><div>${inp(`prim.opp.${i}.word`, it.word, 'word')}</div><div>${inp(`prim.opp.${i}.opposite`, it.opposite, 'opposite')}</div></div></div>`; });
  }
  h += secCard('composition', 'السؤال الثاني — ' + (PC ? 'Controlled Writing' : 'Guided Composition') + '', MK[1], q2);
  // ٣ القراءة
  let q3 = P.ps.length ? `<div class="sub">أ) طابق الجملة بالصورة — اختر الجملة الصحيحة وارفع الصور (${P.ps.filter((x) => x.img).length} من ${P.ps.length})</div><div class="pics">` : none;
  P.ps.forEach((it, i) => {
    const gi = P.qa.length + i;
    const ex = (it.sents || []).map((s, j) => `<label class="opt${it.ans === j ? ' ok' : ''}" style="margin-top:4px"><input type="radio" name="ps${i}" data-ans="prim.ps.${i}" value="${j}"${it.ans === j ? ' checked' : ''}><span class="muted">${'ab'[j]}-</span><input type="text" data-p="prim.ps.${i}.sents.${j}" value="${esc(s)}"></label>`).join('');
    q3 += pePicTile('prim', gi, `prim.ps.${i}`, it, `<div class="opts" style="display:block">${ex}</div>`);
  });
  if (P.ps.length) q3 += '</div>';
  if (P.pf.length) {
    q3 += `<div class="sub">ب) أكمل الجملة من الصندوق تحت الصورة — الكلمة الزائدة في الصندوق: <b class="en">${esc((E.pe || {}).pfX || '')}</b></div><div class="pics">`;
    P.pf.forEach((it, i) => { const gi = P.qa.length + P.ps.length + i; q3 += pePicTile('prim', gi, `prim.pf.${i}`, it, `<span class="lbl">الجملة (الفراغ = ____)</span>${inp(`prim.pf.${i}.s`, it.s, 'sentence')}`); });
    q3 += '</div>';
  }
  if (P.text) {
    const t = P.text; const gi = P.qa.length + P.ps.length + P.pf.length + P.opp.length;
    q3 += `<div class="sub">ب) نص قصير وسؤالان</div><div class="it${t.warn ? ' warn' : ''}" data-sec="prim" data-i="${gi}"><div class="it-h">${tagOf(t)}${rbtn('prim', gi)}</div><label class="f">العنوان${inp('prim.text.title', t.title)}</label><label class="f" style="margin-top:6px">أسطر النص (كل سطر وحده)<textarea class="en" rows="6" data-lines="1">${esc((t.lines || []).join('\n'))}</textarea></label>
      ${t.mcq.map((q, i) => `<div style="margin-top:6px">${inp(`prim.text.mcq.${i}.stem`, q.stem)}${optsHTML(`prim.text.mcq.${i}`, q, 'tx' + i)}</div>`).join('')}</div>`;
  }
  h += secCard('reading', 'السؤال الثالث — Reading Short Sentences', MK[2], q3);
  // ٤ القواعد
  let q4 = E.grammar.some((x) => x.kind === 'mcq') ? '<div class="sub">اختيار من ثلاثة (درجة لكل فقرة) — الفراغ ____ يُستبدل بالخيارات بين قوسين في الورقة</div>' : none;
  E.grammar.forEach((it, i) => { if (it.kind === 'mcq') q4 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="grammar" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('grammar', i)}</div>${inp(`grammar.${i}.stem`, it.stem)}${optsHTML(`grammar.${i}`, it, 'g' + i)}</div>`; });
  h += secCard('grammar', 'السؤال الرابع — Grammar', MK[3], q4);
  // ٥ المفردات
  const V = E.vocab; let q5 = V.length ? '' : none;
  const pics = V.map((x, i) => [x, i]).filter(([x]) => x.kind === 'picture');
  if (pics.length) { q5 += `<div class="sub">أ) اكتب الكلمة تحت الصورة — ارفع صورة لكل كلمة (${pics.filter(([x]) => x.img).length} من ${pics.length})</div><div class="pics">`; pics.forEach(([it, i]) => { q5 += pePicTile('vocab', i, `vocab.${i}`, it); }); q5 += '</div>'; }
  if (V.some((x) => x.kind === 'match')) {
    q5 += `<div class="sub">ب) أكمل بالكلمة المناسبة من الصندوق (تعريفات) — الكلمة الزائدة: <b class="en">${esc((E.pe || {}).dX || '')}</b></div>`;
    V.forEach((it, i) => { if (it.kind === 'match') q5 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="vocab" data-i="${i}"><div class="it-h">${tagOf(it)}${rbtn('vocab', i)}</div><div class="two"><div>${inp(`vocab.${i}.word`, it.word, 'word')}</div><div>${inp(`vocab.${i}.meaning`, it.meaning, 'meaning')}</div></div></div>`; });
  }
  h += secCard('vocab', 'السؤال الخامس — Vocabulary', MK[4], q5);
  // ٦ الإملاء
  let q6 = E.spelling.length ? `<div class="sub">${A ? 'أكمل الحرف الناقص من صندوق الحروف' : 'اختر الحرف الناقص من حرفين (½ لكل فقرة)'} — ارفع صورة لكل كلمة (${E.spelling.filter((x) => x.img).length} من ${E.spelling.length})</div><div class="pics">` : none;
  E.spelling.forEach((it, i) => { q6 += pePicTile('spelling', i, `spelling.${i}`, it, `<div class="en" dir="ltr" style="font-weight:700;padding:4px 0">${esc(String(it.gapped || '').replace('_', '__'))} <span class="muted">(${esc(it.letter)}${A ? '' : ' / ' + esc(it.alt)})</span></div>`); });
  if (E.spelling.length) q6 += '</div>';
  h += secCard('spelling', 'السؤال السادس — Orthography', MK[5], q6);
  $('secNav').innerHTML = '<button data-go="prim">العامة</button><button data-go="composition">التعبير</button><button data-go="reading">القراءة</button><button data-go="grammar">القواعد</button><button data-go="vocab">المفردات</button><button data-go="spelling">الإملاء</button><button data-go="coverage">الشمول</button>';
  $('edBody').innerHTML = h;
  renderCoverage();
}

// ---------- الورقة ----------
function peGrade(m) { const b = C[m.grade] || {}; return { ar: b.gradeAr || 'السادس الابتدائي', en: b.gradeEn || '6th Elementary Grade' }; }
function peTerm(m) { return m.term === '2' ? { ar: 'الثاني', en: 'Second' } : { ar: 'الأول', en: 'First' }; }
const peYear = (m) => String(m.year || '').trim();
const peGap = () => '<span class="pe-dots">…………………</span>';
function peStem(q, ka) { // ____ ← (أ – ب – جـ)
  const o = `<b>(${q.options.map((x, j) => (ka && j === q.ans ? `<span class="ka"><u>${esc(x)}</u></span>` : esc(x))).join(' – ')})</b>`;
  const s = esc(q.stem || '');
  return /_{2,}/.test(s) ? s.replace(/_{2,}/, o) : `${s} ${o}`;
}
function peSent(s, ans, ka) { const t = esc(s || ''); const fill = ka ? `<span class="ka">${esc(ans)}</span>` : peGap(); return /_{2,}/.test(t) ? t.replace(/_{2,}/, fill) : `${t} ${fill}`; }
function peCover(m) {
  const A = m.tmpl === 'pA'; const g = peGrade(m); const t = peTerm(m); const y = peYear(m) || '144…';
  const info = `<div class="pe-ar">${[`التاريخ: &nbsp; / &nbsp; / ${y}هـ`, `الصف: ${g.ar}`, `الزمن: ${m.time || 'ساعة ونصف'}`, 'المادة: اللغة الإنجليزية'].map((x) => `<div>${art(x.replace(/&nbsp;/g, ' '))}</div>`).join('')}</div>`;
  let h = `<div class="pe-top">${info}<img class="logo" src="${LOGO}" alt=""><div class="pe-book">${esc(C[m.grade].name)}<small>${esc(m.school || schoolDef(m))}</small></div></div><hr class="pe-hr">`;
  if (A) {
    h += `<div class="pe-cbox">${[`أسئلة اختبار مادة اللغة الإنجليزية للصف ${g.ar}`, `للعام الدراسي ${y} هـ`, `الفصل الدراسي ${t.ar}`, 'عدد الأوراق: ......'].map((x) => `<div>${art(x)}</div>`).join('')}</div>
    <div class="pe-ibox">${['اسم الطالب: ..........................................................................', 'رقم الجلوس: ......................................................................', 'اليوم: ..........................................', `التاريخ: ......... / ......... / ${y} هـ`, 'الزمن: ..............................'].map((x) => `<div>${art(x)}</div>`).join('')}</div>
    <table class="pe-mt"><tr><th style="width:12%"></th><th>Questions</th><th style="width:14%">Mark</th><th style="width:24%">Student's mark</th></tr>${PE_QS.map((q, i) => `<tr><td>Q${i + 1}</td><td>${q}</td><td><b>${PE_MK[i]}</b></td><td></td></tr>`).join('')}<tr><td colspan="2"><b>Total :</b></td><td><b>40</b></td><td></td></tr></table>
    <div class="pe-sig"><div>${art('المصحح: ..................................................... التوقيع: ...........................')}</div><div>${art('المراجع: ..................................................... التوقيع: ...........................')}</div><div class="pe-tch">${art('معلم المادة: ' + (m.teacher ? esc(m.teacher) : '............................'))}</div></div>`;
  } else {
    h += `<div class="pe-title">${art(`الاختبار النهائي لمادة اللغة الإنجليزية – الصف ${g.ar} – الفصل الدراسي ${t.ar} (${roundAr(m)}${isAltM(m) ? ' – الاختبار البديل' : ''}) لعام ${y} هـ`)}</div>
    <div class="pe-inst">${['عزيزي الطالب:', '- استعن بالله ثم أجب عن الأسئلة', '- فضلاً تأكد من كتابة اسمك الرباعي ورقم الجلوس', '- الإجابة باللون الأزرق فقط'].map((x, i) => `<div${i ? '' : ' class="b"'}>${art(x)}</div>`).join('')}</div>
    <table class="pe-st2" dir="rtl"><tr><td class="l">${art('اسم الطالب رباعياً')}</td><td colspan="3"></td></tr><tr><td class="l">${art('رقم الجلوس:')}</td><td></td><td>${art('الصف: ' + g.ar)}</td><td>${art('المادة: اللغة الإنجليزية')}</td></tr><tr><td class="l">${art('اليوم:')}</td><td colspan="3">${art(`التاريخ: ...... / ...... / ${y} هـ`)}</td></tr></table>
    <table class="pe-mt2" dir="rtl"><tr><th>${art('السؤال')}</th><th style="width:11%">${art('الدرجة رقماً')}</th><th style="width:27%">${art('الدرجة كتابة')}</th><th style="width:12%">${art('المصحح وتوقيعه')}</th><th style="width:12%">${art('المراجع وتوقيعه')}</th><th style="width:12%">${art('المدقق وتوقيعه')}</th></tr>
      ${PE_QS.map((q) => `<tr><td class="q">${q}</td><td></td><td class="w">${art('فقط')}</td><td></td><td></td><td></td></tr>`).join('')}<tr class="tot"><td>${art('المجموع')}</td><td><b>40</b></td><td class="w">${art('فقط')}</td><td></td><td></td><td></td></tr></table>`;
  }
  return h;
}
function peHead2(m) {
  const A = m.tmpl === 'pA'; const g = peGrade(m); const t = peTerm(m); const y = peYear(m) || '144…';
  if (!A) return `<div class="pe-eh"><div></div><div class="r">${g.en}<br>Time: ${esc(/ساعة ونصف/.test(m.time || 'ساعة ونصف') ? 'An hour and a half' : (m.time || ''))}<br>Number of papers: ......</div></div><div class="pe-ec">Final Exam – ${t.en} Term – ${esc(y)} AH${formLine(m)}</div><hr class="pe-hr">`;
  return `<table class="pe-gt" dir="rtl"><tr><td class="l">${art('الدرجة رقماً')}</td><td><b>40</b></td><td class="l">${art('الدرجة كتابة')}</td><td>${art('درجة فقط')}</td><td class="l">${art('اسم المصحح')}</td><td class="l">${art('توقيعه')}</td><td class="l">${art('اسم المراجع')}</td><td class="l">${art('توقيعه')}</td></tr><tr class="e"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr></table>
    <div class="pe-l1">${art(`اختبار اللغة الإنجليزية نهائي – ${roundAr(m)}${isAltM(m) ? ' (البديل)' : ''} – للصف ${g.ar} – الفصل الدراسي ${t.ar} ${y}هـ`)}${formLine(m)}</div>
    <div class="pe-l2">${art('اسم الطالب: ........................................................   الفصل: ..................')}</div>`;
}
const peSH = (i, mark) => `<div class="pe-sh"><span>${PE_ROMAN[i]}. <u>${PE_QS[i]}:</u></span>${frac(mark)}</div>`;
const peST = (t) => `<div class="pe-st">${t}</div>`;
const peImg = (it) => (it && it.img ? `<img src="${it.img}" alt="">` : '<span class="pe-noimg"></span>');
function primEnBody(ka) {
  if (EXAM.meta.tmpl === 'pW') return wsBody(ka);
  if (EXAM.meta.tmpl === 'pC') return primEnBodyC(ka);
  const E = EXAM; const m = E.meta; const A = m.tmpl === 'pA'; const P = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const K = (t) => (ka ? `<span class="ka">${t}</span>` : '');
  let h = '';
  if (ka) h += keyBanner();
  else h += `${peCover(m)}<div class="pbreak keypage">`;
  h += ka ? '' : peHead2(m);
  if (coverAny() && !ka) h = coverHTML() + '<div class="keypage">';
  // I
  if (P.qa.length) {
    h += `<div class="keep">${peSH(0, 7)}${peST('A- <u>Match the questions with the correct answers:</u>')}<table class="pe-match"><colgroup><col style="width:50%"><col style="width:7%"><col></colgroup>${A ? '' : '<tr><th>A</th><th></th><th>B</th></tr>'}`;
    P.qa.forEach((q, i) => { const j = O.qa[i]; const a = P.qa[j]; h += `<tr><td>${i + 1}. ${esc(q.q)}</td><td class="c">${K(j + 1)}</td><td>${esc(a.a)}</td></tr>`; });
    h += '</table></div>';
  }
  // II
  const c = E.composition;
  if (c || (A && (E.grammar.some((x) => x.kind === 'do') || P.opp.length))) {
    h += `<div class="keep">${peSH(1, 7)}`;
    if (c && c.mode === 'words') {
      h += `<div class="pe-ct"><u>A. Write a short paragraph about ${esc(c.title || 'yourself')}.</u></div><div class="pe-ct2"><u>Use the helping words to help you :</u></div><div class="pe-hw">${(c.words || []).map(esc).join(' – ')}</div>`;
      h += ka ? `<div class="kmodel">${K(esc(c.model || ''))}</div></div>` : `${'<div class="pe-line"></div>'.repeat(6)}</div>`;
    } else if (c) {
      const box = O.cb.map((k) => esc(c.answers[k])).join(' – ');
      let n = 0; const para = esc(c.paragraph || '').replace(/_{2,}/g, () => { const a = c.answers[n++] || ''; return ka ? `<span class="ka">${esc(a)}</span>` : peGap(); });
      h += `${peST(`A- <u>Complete the paragraph about <i>${esc(c.title)}</i>. Use the words from the box.</u>`)}<div class="pe-box">${box}</div><div class="pe-para"><div class="t"><u>${esc(c.title)}</u></div><p>${para}</p></div></div>`;
    }
    if (A) {
      const dos = E.grammar.filter((x) => x.kind === 'do');
      if (dos.length) { h += `<div class="keep">${peST('B. <u>Rearrange the words to form sentences:</u>')}`; dos.forEach((it, i) => { h += `<div class="pe-rr">${i + 1}- ${(it.chunks || []).map(esc).join(' – ')}</div>${ka ? `<div class="pe-rra">${K(esc(it.answer))}</div>` : '<div class="pe-line"></div>'}`; }); h += '</div>'; }
      if (P.opp.length) h += `<div class="keep">${peST('C. <u>Write the opposite :</u>')}<table class="pe-opp"><tr>${P.opp.map((o, i) => `<td>${i + 1}- ${esc(o.word)} # ${ka ? K(esc(o.opposite)) : peGap()}</td>`).join('')}</tr></table></div>`;
    }
  }
  // III
  if (P.ps.length || P.pf.length || P.text) {
    h += `<div class="keep">${peSH(2, 7)}`;
    if (P.ps.length) h += `${peST('A- <u>Read the sentences then match them with the correct pictures:</u>')}<table class="pe-ps"><tr>${P.ps.map((it) => `<td class="im">${peImg(it)}</td>`).join('')}</tr><tr>${P.ps.map((it) => `<td>${(it.sents || []).map((s, j) => `<div>${ka && j === it.ans ? K(`${'ab'[j]}- ${esc(s)}`) : `${'ab'[j]}- ${esc(s)}`}</div>`).join('')}</td>`).join('')}</tr></table>`;
    h += '</div>';
    if (P.pf.length) {
      const words = [...P.pf.map((x) => x.word), O.pfX]; const box = O.pfBox.map((k) => esc(words[k])).join(' – ');
      h += `<div class="keep">${peST('B- <u>Read and complete. Use the words in the box:</u>')}<div class="pe-box">${box}</div><table class="pe-pf"><tr>${P.pf.map((it) => `<td><div class="im">${peImg(it)}</div><div>${peSent(it.s, it.word, ka)}</div></td>`).join('')}</tr></table></div>`;
    }
    if (P.text) {
      const t = P.text;
      h += `<div class="keep">${peST('B- <u>Look at the text and choose the best option.</u>')}<table class="pe-tx"><tr><td class="q">${t.mcq.map((q, i) => `<div class="qq">${i + 1}- <u>${esc(q.stem)}</u></div>${q.options.map((o, j) => `<div class="oo">${ka && j === q.ans ? K(`${'abc'[j]}- ${esc(o)}`) : `${'abc'[j]}- ${esc(o)}`}</div>`).join('')}`).join('')}</td><td><div class="pe-txt"><div class="tt">${esc(t.title)}</div>${(t.lines || []).map((l) => `<div>${esc(l)}</div>`).join('')}</div></td></tr></table></div>`;
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) h += `<div class="keep">${peSH(3, 7)}${peST('A- <u>Choose the correct answer:</u>')}${gm.map((q, i) => `<div class="pe-g">${i + 1}. ${peStem(q, ka)}</div>`).join('')}</div>`;
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture'); const defs = E.vocab.filter((x) => x.kind === 'match');
  if (pics.length) {
    const per = pics.length > 5 ? 4 : pics.length; const rows = []; for (let i = 0; i < pics.length; i += per) rows.push(pics.slice(i, i + per));
    h += `<div class="keep">${peSH(4, 7)}${peST('A- <u>Write the words under the correct pictures:</u>')}<div class="pe-box">${O.vb.map((k) => esc(pics[k].word)).join(' – ')}</div><table class="pe-vp">${rows.map((r) => `<tr>${r.map((it) => `<td class="im">${peImg(it)}</td>`).join('')}${'<td class="x"></td>'.repeat(per - r.length)}</tr><tr class="a">${r.map((it) => `<td>${K(esc(it.word))}</td>`).join('')}${'<td class="x"></td>'.repeat(per - r.length)}</tr>`).join('')}</table></div>`;
  }
  if (defs.length) {
    const words = [...defs.map((x) => x.word), O.dX];
    h += `<div class="keep">${peST('B- <u>Fill in the blanks with the words from the box.</u>')}<table class="pe-df"><tr><th>${O.dBox.map((k) => esc(words[k])).join(' – ')}</th></tr>${defs.map((d, i) => `<tr><td>${i + 1}- ${ka ? K(esc(d.word)) : peGap()} : ${esc(d.meaning)}</td></tr>`).join('')}</table></div>`;
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    const gw = (it) => esc(String(it.gapped || '')).replace('_', ka ? `<span class="ka">${esc(it.letter)}</span>` : '__');
    if (A) {
      h += `<div class="keep">${peSH(5, 5)}<div class="pe-st pe-spl">A- <u>Fill in the missing letters:</u><span class="pe-lb">${O.sp.map((k) => esc(sp[k].letter)).join(' – ')}</span></div><table class="pe-sp"><tr>${sp.map((it) => `<td class="im">${peImg(it)}</td>`).join('')}</tr><tr class="w">${sp.map((it) => `<td>${gw(it)}</td>`).join('')}</tr></table></div>`;
    } else {
      const rows = []; for (let i = 0; i < sp.length; i += 5) rows.push(sp.slice(i, i + 5));
      h += `<div class="keep">${peSH(5, 5)}${peST('A- <u>Choose the correct missing letters:</u>')}<table class="pe-sp2">${rows.map((r) => `<tr>${r.map((it) => `<td colspan="2" class="im">${peImg(it)}<div class="w">${gw(it)}</div></td>`).join('')}</tr><tr class="l">${r.map((it) => { const ls = it.altFirst ? [it.alt, it.letter] : [it.letter, it.alt]; return ls.map((l) => `<td${ka && l === it.letter ? ' class="kc"' : ''}>${ka && l === it.letter ? K(esc(l)) : esc(l)}</td>`).join(''); }).join('')}</tr>`).join('')}</table></div>`;
    }
  }
  if (!ka) h += `<div class="pe-end"><b>END OF QUESTIONS</b><br><b>BEST OF LUCK</b>${m.teacher ? `<br><b>${esc(m.teacher)}</b>` : ''}</div></div>`;
  return h;
}
// ---------- نموذج الصفوف الثالث إلى السادس الابتدائي (pC): ورقة واحدة بلا غلاف ----------
// I أسئلة عامة ٧ · II كتابة موجّهة ٧ (فقرة ٥ + ترتيب ٢) · III قراءة جمل قصيرة ٧ (صور ٣ + إكمال ٤) · IV قواعد ٧ · V مفردات ٧ · VI إملاء ٥
const PC_QS = ['General Questions', 'Controlled Writing', 'Reading Short Sentences', 'Grammar', 'Vocabulary', 'Orthography (Spelling)'];
const PC_MK = [7, 7, 7, 7, 7, 5]; // مطابق لجدول توزيع الدرجات الرسمي (المرحلة الابتدائية)
const PC_L = 'ABCDEFGHIJ';
const pcTime = (m) => { const t = String(m.time || '').trim(); return !t || /ساعة ونصف/.test(t) ? '1.5 hours' : t; };
const pcYear = (m) => { const y = peYear(m); return /^14\d\d$/.test(y) ? `${y} AH` : y || '……'; };
function pcTitle(m) { const g = peGrade(m); return { t: `${C[m.grade].name} — English Language Test`, s: `${g.en} | ${peTerm(m).en} Semester${showForm(m) ? ' | ' + FORM_EN[m.form || 'A'] : ''} | Total: 40 Marks` }; }
function primEnBodyC(ka) {
  const E = EXAM; const m = E.meta; const P = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const K = (t) => `<span class="ka">${t}</span>`; const BL = '<span class="pc-bl"></span>';
  const SH = (i, sub) => `<div class="pc-sh">${PE_ROMAN[i]}. ${PC_QS[i]} (${PC_MK[i]} Marks)</div>${sub ? `<div class="pc-st">${sub}</div>` : ''}`;
  const T = pcTitle(m);
  let h = ka ? keyBanner() : '';
  // الكليشة: شعار الوزارة · إدارة التعليم · المدرسة · الزمن · العام الدراسي
  h += `<table class="pc-hd"><tr><td class="l">${esc(m.directorate || 'Education Directorate')}<br>${esc(m.school || schoolDef(m))}</td><td class="c"><img src="${LOGO}" alt=""></td><td class="r">Time: ${esc(pcTime(m))}<br>Academic Year: ${esc(pcYear(m))}</td></tr></table>`;
  h += `<div class="pc-s">${esc(T.s)}</div><div class="pc-name">Student Name: <span class="pc-u" style="width:42%"></span> Class: <span class="pc-u" style="width:14%"></span> Date: <span class="pc-u" style="width:16%"></span></div>`;
  if (coverAny()) h = ka ? keyBanner() : coverHTML();
  // I
  if (P.qa.length) {
    const n = P.qa.length; const pos = []; O.qa.forEach((j, i) => { pos[j] = i; });
    h += `<div class="keep">${SH(0, `A. Match each question with the correct answer. Write the answer letter in the blank. (${n} × 1 = ${n})`)}<table class="pc-tb"><tr><th>Question</th><th>Answer</th></tr>`;
    P.qa.forEach((q, i) => { const a = P.qa[O.qa[i]]; h += `<tr><td>${i + 1}. ${esc(q.q)} ${ka ? K(PC_L[pos[i]]) : BL}</td><td>${PC_L[i]}. ${esc(a.a)}</td></tr>`; });
    h += '</table></div>';
  }
  // II
  const c = E.composition; const dos = E.grammar.filter((x) => x.kind === 'do');
  if (c || dos.length) {
    h += `<div class="keep">${SH(1)}`;
    if (c) {
      h += `<div class="pc-st">A. Write a short paragraph about “${esc(c.title || 'My Day')}”. Use the helping words. (5 marks)</div><div class="pc-hw">${(c.words || []).map(esc).join(' – ')}</div>`;
      h += ka ? `<div class="kmodel">${K(esc(c.model || ''))}</div>` : '<div class="pc-ln"></div>'.repeat(5);
    }
    h += '</div>';
    if (dos.length) h += `<div class="keep"><div class="pc-st">B. Rearrange the words to make correct sentences. (${dos.length} × 1 = ${dos.length})</div>${dos.map((it, i) => `<div class="pc-rr">${i + 1}. ${(it.chunks || []).map(esc).join(' · ')} → ${ka ? K(esc(it.answer)) : '<span class="pc-u" style="width:52%"></span>'}</div>`).join('')}</div>`;
  }
  // III
  if (P.ps.length || P.pf.length) {
    if (P.ps.length) h += `<div class="keep">${SH(2, `A. Read and choose the correct sentence for each picture. Write (a) or (b). (${P.ps.length} × 1 = ${P.ps.length})`)}<table class="pc-ps"><tr>${P.ps.map((it) => `<td><div class="im">${peImg(it)}</div>${(it.sents || []).map((s, j) => `<div>${ka && j === it.ans ? K(`${'ab'[j]}. ${esc(s)}`) : `${'ab'[j]}. ${esc(s)}`}</div>`).join('')}${ka ? '' : '<div class="pc-ans">Answer: ( &nbsp;&nbsp;&nbsp; )</div>'}</td>`).join('')}</tr></table></div>`;
    else h += SH(2);
    if (P.pf.length) {
      const box = O.pfBox.filter((k) => k < P.pf.length).map((k) => esc(P.pf[k].word)).join(' – ');
      h += `<div class="keep"><div class="pc-st">B. Read and complete. Use the words in the box. (${P.pf.length} × 1 = ${P.pf.length})</div><div class="pc-box">${box}</div>${P.pf.map((it, i) => `<div class="pc-rr">${i + 1}. ${peSent(it.s, it.word, ka).replace('class="pe-dots">…………………', 'class="pe-dots">________________')}</div>`).join('')}</div>`;
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) h += `<div class="keep">${SH(3, `Choose the correct answer. (${gm.length} × 1 = ${gm.length})`)}${gm.map((q, i) => `<div class="pc-rr">${i + 1}. ${peStem(q, ka).replace(/<\/?b>/g, '')}</div>`).join('')}</div>`;
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture');
  if (pics.length) {
    const rows = []; for (let i = 0; i < pics.length; i += 4) rows.push(pics.slice(i, i + 4));
    h += `<div class="keep">${SH(4, `A. Write the correct word under each picture. Use the word box. (${pics.length} × 1 = ${pics.length})`)}<div class="pc-wb">${O.vb.map((k) => esc(pics[k].word)).join(' – ')}</div><table class="pc-vp">${rows.map((r, ri) => `<tr>${r.map((it, j) => `<td><div class="im">${peImg(it)}</div><div class="n">${ri * 4 + j + 1}. ${ka ? K(esc(it.word)) : '<span class="pc-u" style="width:60%"></span>'}</div></td>`).join('')}${'<td class="x"></td>'.repeat(4 - r.length)}</tr>`).join('')}</table></div>`;
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    const gw = (it) => esc(String(it.gapped || '')).replace('_', ka ? K(esc(it.letter)) : '__');
    h += `<div class="keep">${SH(5, `Fill in the missing letters. Use the letters in the box. (${sp.length} × 1 = ${sp.length})`)}<div class="pc-hw" style="text-align:left">${O.sp.map((k) => esc(sp[k].letter)).join(' – ')}</div><table class="pc-sp"><tr>${sp.map((it) => `<td><div class="im">${peImg(it)}</div><div class="w">${gw(it)}</div></td>`).join('')}</tr></table></div>`;
  }
  if (!ka) h += `<div class="keep pc-end"><div>END OF QUESTIONS</div><div>BEST OF LUCK</div>${m.teacher ? `<div>Teacher: ${esc(m.teacher)}</div>` : ''}</div>`;
  return h;
}
const PC_CSS = `
.sheet table.pc-hd{width:100%;border-collapse:collapse;border:1.5px solid #000;margin-bottom:8px}.sheet table.pc-hd td{padding:6px 10px;font-size:11pt;line-height:1.55;vertical-align:middle;width:38%}
.sheet table.pc-hd td.c{text-align:center;width:24%;border-left:1.5px solid #000;border-right:1.5px solid #000}.sheet table.pc-hd td.c img{height:56px}.sheet table.pc-hd td.r{text-align:right}
.sheet .pc-t{text-align:center;font-weight:800;font-size:19pt;margin-top:4px}.sheet .pc-s{text-align:center;font-size:11.5pt;margin:2px 0 6px}
.sheet .pc-name{font-size:11.5pt;margin:4px 0 2px}.sheet .pc-u{display:inline-block;border-bottom:1px solid #000;height:1.05em;vertical-align:baseline}
.sheet .pc-bl{display:inline-block;width:52px;border-bottom:1px solid #000;height:1em;vertical-align:baseline}
.sheet .pc-sh{color:#1f3864;font-weight:800;font-size:15pt;margin:12px 0 4px}
.sheet .pc-st{font-size:11.5pt;margin:4px 0 6px}
.sheet table.pc-tb{width:100%;border-collapse:collapse}.sheet table.pc-tb th,.sheet table.pc-tb td{border:1px solid #000;padding:6px 8px;font-size:11pt;text-align:left;width:50%}.sheet table.pc-tb th{background:#d9e8f5;font-weight:400}
.sheet .pc-hw{font-size:12pt;margin:2px 0 6px}.sheet .pc-ln{border-bottom:1px solid #000;height:26px;width:76%}
.sheet .pc-rr{font-size:11.5pt;margin:5px 0}
.sheet table.pc-ps,.sheet table.pc-vp,.sheet table.pc-sp{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet table.pc-ps td,.sheet table.pc-vp td,.sheet table.pc-sp td{border:1px solid #000;padding:6px;vertical-align:bottom;font-size:11pt}
.sheet table.pc-ps .im,.sheet table.pc-vp .im,.sheet table.pc-sp .im{height:96px;display:flex;align-items:center;justify-content:center;margin-bottom:4px}
.sheet table.pc-ps .im img,.sheet table.pc-vp .im img,.sheet table.pc-sp .im img{max-height:96px;max-width:100%;object-fit:contain}
.sheet table.pc-vp td{text-align:center}.sheet table.pc-vp td.x{border:0}.sheet table.pc-vp .n{font-size:11pt}
.sheet table.pc-sp td{text-align:center}.sheet table.pc-sp .w{font-size:12pt;letter-spacing:1px}
.sheet .pc-ans{margin-top:4px;color:#444}
.sheet .pc-box,.sheet .pc-wb{font-size:11.5pt;margin:2px 0 6px}.sheet .pc-wb{font-size:11pt}
.sheet .pc-end{text-align:center;margin-top:16px;font-size:12pt;line-height:1.5}
`;
function peDocxC(D, ka) {
  const K0 = docxKit(D, 22); const { T, P, fixedW, noB } = K0;
  const E = EXAM; const m = E.meta; const Pr = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const CTR = D.AlignmentType.CENTER; const RIGHT = D.AlignmentType.RIGHT; const W = 10300;
  const sb = K0.sb; const nb = K0.nb; const allB = { top: sb, bottom: sb, left: sb, right: sb }; const NB = { top: nb, bottom: nb, left: nb, right: nb };
  const red = (t, o = {}) => T(t, { ...o, red: true });
  const cell = (children, o = {}) => new D.TableCell({ children: Array.isArray(children) ? children : [children], columnSpan: o.span, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: o.va || D.VerticalAlign.CENTER, borders: o.borders || allB });
  const row = (cells, o = {}) => new D.TableRow({ cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined, children: cells });
  const tbl = (cols, rows, o = {}) => new D.Table({ ...fixedW(cols), borders: o.borders, rows });
  const img = (it, w, h) => (it && it.img ? docxImg(D, it.img, w, h) : P(' ', { after: 0 }));
  const kids = [];
  const SH = (i) => kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 200, after: 60 }, children: [new D.TextRun({ text: `${PE_ROMAN[i]}. ${PC_QS[i]} (${PC_MK[i]} Marks)`, font: 'Arial', size: 30, bold: true, color: '1F3864' })] }));
  const ST = (t) => kids.push(P(t, { keep: true, after: 60 }));
  const BL = '________';
  if (ka) kids.push(P([red(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { size: 26 })], { align: CTR, after: 100 }));
  // الكليشة
  kids.push(tbl([3900, 2500, 3900], [row([
    cell([P(m.directorate || 'Education Directorate', { after: 0 }), P(m.school || schoolDef(m), { after: 0 })]),
    cell([docxImg(D, LOGO, 104, 56)]),
    cell([P(`Time: ${pcTime(m)}`, { after: 0, align: RIGHT }), P(`Academic Year: ${pcYear(m)}`, { after: 0, align: RIGHT })]),
  ], { h: 900 })]));
  const TT = pcTitle(m);
  kids.push(P(TT.s, { align: CTR, after: 80 }));
  kids.push(P('Student Name: ________________________________  Class: __________  Date: ______________', { after: 60 }));
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  // I
  if (Pr.qa.length) {
    const n = Pr.qa.length; const pos = []; O.qa.forEach((j, i) => { pos[j] = i; });
    SH(0); ST(`A. Match each question with the correct answer. Write the answer letter in the blank. (${n} × 1 = ${n})`);
    kids.push(tbl([5150, 5150], [row(['Question', 'Answer'].map((x) => cell(P(x, { after: 0 }), { fill: 'D9E8F5' }))), ...Pr.qa.map((q, i) => row([cell(P([T(`${i + 1}. ${q.q} `), ka ? red(PC_L[pos[i]]) : T('______')], { after: 0 })), cell(P(`${PC_L[i]}. ${Pr.qa[O.qa[i]].a}`, { after: 0 }))], { h: 400 }))]));
  }
  // II
  const c = E.composition; const dos = E.grammar.filter((x) => x.kind === 'do');
  if (c || dos.length) {
    SH(1);
    if (c) {
      ST(`A. Write a short paragraph about “${c.title || 'My Day'}”. Use the helping words. (5 marks)`);
      kids.push(P((c.words || []).join(' – '), { after: 80, keep: true }));
      if (ka) kids.push(P([red(c.model || '')], { after: 80 })); else for (let i = 0; i < 5; i++) kids.push(P(''.padEnd(75, '_'), { after: 60, keep: i < 4 }));
    }
    if (dos.length) { ST(`B. Rearrange the words to make correct sentences. (${dos.length} × 1 = ${dos.length})`); dos.forEach((it, i) => kids.push(P([T(`${i + 1}. ${(it.chunks || []).join(' · ')} → `), ka ? red(it.answer) : T(''.padEnd(45, '_'))], { after: 60, keep: i < dos.length - 1 }))); }
  }
  // III
  if (Pr.ps.length || Pr.pf.length) {
    SH(2);
    if (Pr.ps.length) {
      ST(`A. Read and choose the correct sentence for each picture. Write (a) or (b). (${Pr.ps.length} × 1 = ${Pr.ps.length})`);
      const cw = Math.floor(W / Pr.ps.length);
      kids.push(tbl(Array(Pr.ps.length).fill(cw), [row(Pr.ps.map((it) => cell([img(it, 120, 90), ...(it.sents || []).map((s, j) => P([ka && j === it.ans ? red(`${'ab'[j]}. ${s}`) : T(`${'ab'[j]}. ${s}`)], { after: 0 }))], { va: D.VerticalAlign.BOTTOM })), { h: 1900 })]));
    }
    if (Pr.pf.length) {
      kids.push(P('', { after: 40 })); ST(`B. Read and complete. Use the words in the box. (${Pr.pf.length} × 1 = ${Pr.pf.length})`);
      kids.push(P(O.pfBox.filter((k) => k < Pr.pf.length).map((k) => Pr.pf[k].word).join(' – '), { after: 60, keep: true }));
      Pr.pf.forEach((it, i) => { const ps = String(it.s || '').split(/_{2,}/); const runs = [T(`${i + 1}. `)]; ps.forEach((s, k) => { runs.push(T(s)); if (k < ps.length - 1) runs.push(ka ? red(it.word) : T('________________')); }); kids.push(P(runs, { after: 60 })); });
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) {
    SH(3); ST(`Choose the correct answer. (${gm.length} × 1 = ${gm.length})`);
    gm.forEach((q, i) => {
      const parts = String(q.stem || '').split(/_{2,}/); const opt = [T('(')]; q.options.forEach((o, j) => { if (j) opt.push(T(' – ')); opt.push(ka && j === q.ans ? red(o) : T(o)); }); opt.push(T(')'));
      const runs = [T(`${i + 1}. `)]; if (parts.length > 1) { runs.push(T(parts[0])); runs.push(...opt); runs.push(T(parts.slice(1).join(' '))); } else { runs.push(T(parts[0] + ' ')); runs.push(...opt); }
      kids.push(P(runs, { after: 50 }));
    });
  }
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture');
  if (pics.length) {
    SH(4); ST(`A. Write the correct word under each picture. Use the word box. (${pics.length} × 1 = ${pics.length})`);
    kids.push(P(O.vb.map((k) => pics[k].word).join(' – '), { after: 60, keep: true, size: 20 }));
    const rows = []; for (let i = 0; i < pics.length; i += 4) { const r = pics.slice(i, i + 4); rows.push(row([...r.map((it, j) => cell([img(it, 110, 85), P([T(`${i + j + 1}. `), ka ? red(it.word) : T(BL)], { align: CTR, after: 0 })], { va: D.VerticalAlign.BOTTOM })), ...Array(4 - r.length).fill(0).map(() => cell(P(''), { borders: NB }))], { h: 1750 })); }
    kids.push(tbl(Array(4).fill(Math.floor(W / 4)), rows));
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    SH(5); ST(`Fill in the missing letters. Use the letters in the box. (${sp.length} × 1 = ${sp.length})`);
    kids.push(P(O.sp.map((k) => sp[k].letter).join(' – '), { after: 60, keep: true }));
    const gw = (it) => { const s0 = String(it.gapped || ''); const k = s0.indexOf('_'); return k < 0 ? [T(s0)] : [T(s0.slice(0, k)), ka ? red(it.letter) : T('__'), T(s0.slice(k + 1))]; };
    kids.push(tbl(Array(sp.length).fill(Math.floor(W / sp.length)), [row(sp.map((it) => cell([img(it, 100, 80), P(gw(it), { align: CTR, after: 0 })], { va: D.VerticalAlign.BOTTOM })), { h: 1700 })]));
  }
  if (!ka) {
    kids.push(P('', { after: 120 }));
    ['END OF QUESTIONS', 'BEST OF LUCK', ...(m.teacher ? [`Teacher: ${m.teacher}`] : [])].forEach((x) => kids.push(P(x, { align: CTR, after: 0, keep: true })));
  }
  return kids;
}

// ===================== أوراق العمل — أول وثاني ابتدائي (We Can! 1 و 2) =====================
// لا يوجد اختبار في الإنجليزي للصفين الأول والثاني: أوراق عمل تركّز على مهارة (أو أكثر) في كل وحدة، ولكل مهارة جدول تقييم
// (متفوق / متقدم / متمكن / غير مجتاز). تُبنى من بيانات الوحدة والصور المحفوظة بلا ذكاء اصطناعي، فهي فورية وتتنوّع عند إعادة التوليد.
const isWSF = (f) => !!f && !isMathF(f) && f.meta && f.meta.tmpl === 'pW';
const WS_SK = {
  qa: ['Ask and respond to basic questions', 'الإجابة على أسئلة أساسية ومحادثات قصيرة'],
  tick: ['Read and comprehend simple sentences', 'قراءة وفهم الجمل البسيطة'],
  picnum: ['Recognise words and match them with pictures', 'التعرف على الكلمات ومطابقتها بالصور'],
  letters: ['Write upper/lower case letters', 'كتابة الحروف الكبيرة والصغيرة'],
  copy: ['Copy words, numbers and simple short sentences', 'نسخ كلمات وأرقام وجمل قصيرة بسيطة'],
  trace: ['Trace words and sentences from left to right', 'تتبّع الكلمات والجمل والكتابة من اليسار إلى اليمين'],
  colors: ['Identify main colors', 'تحديد الألوان الرئيسية'],
  sounds: ['Recognise and match sounds to letters', 'التعرف على الأصوات ومطابقتها مع الحروف'],
  listen: ['Listen and follow simple commands', 'الاستماع وتنفيذ أوامر بسيطة'],
  numwords: ['Recognise numbers and number words', 'التعرف على الأرقام وكلماتها'],
  ordinal: ['Recognise ordinal numbers', 'التعرف على الأعداد الترتيبية'],
  shapes: ['Identify basic shapes', 'تحديد الأشكال الأساسية'],
  fill: ['Complete sentences with the correct word', 'إكمال الجمل بالكلمة المناسبة'],
  opp: ['Match opposite words', 'مطابقة الكلمات المتضادة'],
};
const WS_COLORS = { red: '#e53935', orange: '#fb8c00', yellow: '#fdd835', green: '#43a047', blue: '#1e88e5', purple: '#8e24aa', pink: '#f48fb1', white: '#ffffff', black: '#111111', brown: '#795548' };
const WS_NUMW = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const WS_ORD = [['1st', 'first'], ['2nd', 'second'], ['3rd', 'third'], ['4th', 'fourth'], ['5th', 'fifth']];
const WS_SHAPES = ['square', 'triangle', 'rectangle', 'circle', 'diamond', 'star'];
const WS_SHAPE_SVG = {
  square: '<rect x="10" y="10" width="40" height="40"/>', triangle: '<polygon points="30,8 54,52 6,52"/>', rectangle: '<rect x="4" y="16" width="52" height="28"/>',
  circle: '<circle cx="30" cy="30" r="22"/>', diamond: '<polygon points="30,5 55,30 30,55 5,30"/>', star: '<polygon points="30,5 37,22 55,23 41,35 46,53 30,43 14,53 19,35 5,23 23,22"/>',
};
// إعداد كل وحدة: المهارات المطلوبة ومحتواها. الكلمات المصوّرة تُرشَّح تلقائياً بحسب وجود صورة في المكتبة.
const WS_CFG = {
  wc1: {
    1: [
      { k: 'qa', pairs: [["What's your name?", 'My name is Ali.', 'I am 13.'], ['Hello!', 'Hi.', 'I am 13.'], ['How are you?', "I'm fine, thank you.", 'I am 13.'], ['Good-bye!', 'See you again.', 'My name is Ali.']] },
      { k: 'letters', pool: 'ABCDEFGHIJ' },
      { k: 'copy', items: ['Hello', 'Good-bye', 'Thank you'] },
      { k: 'colors', words: ['red', 'yellow', 'green', 'blue', 'black', 'white', 'orange', 'pink'] },
      { k: 'trace', lines: ["What's your name?", 'My name is Ali.', 'How are you?', "I'm fine, thank you."] },
    ],
    2: [
      { k: 'listen', lines: ['Close your eyes!', 'Raise your hands!', 'Clap your hands!', 'Open your eyes!'] },
      { k: 'tick', tpl: 'Touch your {w}.', words: ['head', 'eyes', 'ears', 'mouth', 'nose'] },
      { k: 'picnum', words: ['head', 'eyes', 'ears', 'mouth', 'nose'] },
      { k: 'letters', pool: 'abcdefghijklmnop' },
      { k: 'trace', lines: ['Touch your nose.', 'Clap your hands.', 'Stand up, please.'] },
    ],
    3: [
      { k: 'picnum', words: ['Grandpa', 'Grandma', 'Dad', 'Mom', 'brother', 'sister'] },
      { k: 'qa', pairs: [['This is my brother.', 'Nice to meet you.', 'I am fine.'], ['Nice to meet you.', 'Nice to meet you, too.', 'Good-bye.'], ['This is my sister.', 'Nice to meet you.', 'It is red.']] },
      { k: 'sounds', words: ['apple', 'bear', 'cow', 'duck', 'egg'], pool: 'ABCDE' },
      { k: 'letters', pool: 'ABCDE' },
      { k: 'trace', lines: ['This is my mom.', 'Nice to meet you.'] },
    ],
    4: [
      { k: 'numwords' },
      { k: 'qa', pairs: [['How old are you?', "I'm nine years old.", "I'm fine."], ['How old are you?', "I'm seven years old.", 'It is a star.'], ["What's this shape?", "It's a circle.", "I'm ten."]] },
      { k: 'shapes' },
      { k: 'sounds', words: ['fish', 'goat', 'hat', 'ink', 'jet'], pool: 'FGHIJ' },
      { k: 'trace', lines: ["I'm nine years old.", "It's a star."] },
    ],
    5: [
      { k: 'tick', tpl: "It's a {w}.", words: ['pencil', 'notebook', 'eraser', 'apple'] },
      { k: 'qa', pairs: [["What's this?", "It's a pencil.", "I'm fine."], ["What's that?", "It's a notebook.", 'Nice to meet you.'], ['What color is it?', "It's red.", "I'm nine."]] },
      { k: 'colors', words: ['purple', 'green', 'blue', 'orange', 'brown', 'pink'] },
      { k: 'picnum', words: ['pencil', 'notebook', 'eraser', 'apple', 'bear', 'fish'] },
      { k: 'sounds', words: ['apple', 'bear', 'duck', 'fish', 'goat', 'hat', 'ink', 'jet'], pool: 'ABCDEFGHIJ' },
    ],
  },
  wc2: {
    1: [
      { k: 'tick', tpl: "I'm {w}.", words: ['hungry', 'thirsty', 'hot', 'cold', 'sleepy', 'scared'] },
      { k: 'qa', pairs: [["What's the matter?", "I'm hungry.", "It's a clock."], ['How are you?', "I'm great, thanks.", "It's a cap."], ['Nice to meet you.', 'Nice to meet you, too.', "I'm hot."]] },
      { k: 'ordinal' },
      { k: 'sounds', words: ['cap', 'clap', 'lock', 'tape', 'iron', 'ink'], pool: 'CLTIP' },
      { k: 'trace', lines: ["I'm hungry.", "I'm sleepy.", 'How are you?'] },
    ],
    2: [
      { k: 'picnum', words: [['T-shirt', 'T-shirt'], 'cap', 'jeans', 'skirt', 'hat', 'shoes'] },
      { k: 'tick', tpl: "I'm wearing {w}.", words: [['cap', 'a cap'], ['jeans', 'jeans'], ['skirt', 'a skirt'], ['hat', 'a hat'], ['shoes', 'shoes'], ['dress', 'a dress']] },
      { k: 'qa', pairs: [['Whose hat is this?', "It's mine.", "I'm hungry."], ['Who is wearing green today?', 'I am.', "It's a hat."], ['Whose cap is that?', "Maybe it's Noura's.", 'I am nine.']] },
      { k: 'colors', words: ['green', 'blue', 'black', 'white', 'red', 'yellow'] },
      { k: 'sounds', words: ['parrot', 'panda', 'bear', 'bed', 'plane', 'plate'], pool: 'PBGLC' },
      { k: 'trace', lines: ["I'm wearing a cap.", 'Who is wearing green?'] },
    ],
    3: [
      { k: 'picnum', words: ['watching TV', 'eating snacks', 'doing my homework', 'playing football', 'playing computer games', 'doing karate'] },
      { k: 'tick', tpl: "I'm {w}.", words: ['watching TV', 'eating snacks', 'doing my homework', 'playing football', 'playing computer games', 'doing karate'] },
      { k: 'qa', pairs: [['What are you doing?', "I'm watching TV.", "I'm hot."], ['Can I speak to Joe?', 'Speaking.', "It's a phone."], ['Hello.', 'Hi! What are you doing?', 'Good-bye.']] },
      { k: 'sounds', words: ['tiger', 'door', 'duck', 'phone', 'elephant', 'ring', 'wing'], pool: 'TDPEN' },
      { k: 'copy', items: ['Speaking', 'Hello', 'watching TV'] },
    ],
    4: [
      { k: 'opp', pairs: [['big', 'small'], ['short', 'long'], ['quiet', 'noisy'], ['weak', 'strong']] },
      { k: 'picnum', words: ['spring', 'summer', 'fall', 'winter', 'snow', 'mountains'] },
      { k: 'tick', tpl: "It's {w}.", words: [['snake', 'a snake'], ['campfire', 'a campfire'], ['gorilla', 'a gorilla'], ['crab', 'a crab'], ['goat', 'a goat']] },
      { k: 'sounds', words: ['goat', 'gorilla', 'crab', 'grass', 'snake', 'snow'], pool: 'CGSNK' },
      { k: 'trace', lines: ["It's beautiful.", "It's big."] },
    ],
    5: [
      { k: 'fill', box: ['playing', 'cycling', 'helping', 'walking'], sents: [["We're ____ football.", 'playing'], ["They're ____ to school.", 'walking'], ["He's ____ his brother.", 'helping'], ["I'm ____ a bike.", 'cycling']] },
      { k: 'opp', pairs: [['hot', 'cold'], ['sweet', 'sour'], ['big', 'small'], ['noisy', 'quiet']] },
      { k: 'qa', pairs: [['Good morning!', 'Good morning.', 'Goodnight.'], ['Are you walking?', "No, we're cycling.", "It's mine."], ['Do you want one?', 'Yes, please.', "I'm sleepy."]] },
      { k: 'tick', tpl: "It's {w}.", words: ['hot', 'cold'] },
      { k: 'copy', items: ['Good morning', 'Good evening', 'Goodnight'] },
    ],
  },
};
const wsWordOf = (x) => (Array.isArray(x) ? x[0] : x); const wsPhrase = (x) => (Array.isArray(x) ? x[1] : x);
const wsPicOk = (x) => !!libImg(wsWordOf(x));
const wsPick = (list, n) => shuffle(list).slice(0, n);
function wsMake(cfg) {
  const k = cfg.k; const o = { k };
  if (k === 'qa') {
    o.items = wsPick(cfg.pairs, 3).map(([q, ok, bad]) => ({ q, ok, bad, first: Math.random() < 0.5 }));
    if (!o.items.some((x) => x.first)) o.items[0].first = true; if (o.items.every((x) => x.first) && o.items.length > 1) o.items[o.items.length - 1].first = false;
  } else if (k === 'tick') {
    const ws = wsPick(cfg.words.filter(wsPicOk), Math.min(4, cfg.words.filter(wsPicOk).length)); const n = ws.length;
    const flags = shuffle(Array.from({ length: n }, (_, i) => i % 2 === 0)); // نصفها مطابق للصورة
    o.items = ws.map((w, i) => {
      const other = ws[(i + 1) % n]; const same = flags[i] || n < 2;
      return { sent: cfg.tpl.replace('{w}', wsPhrase(w)), img: libImg(wsWordOf(same ? w : other)), ok: same };
    });
  } else if (k === 'picnum') {
    const ws = wsPick(cfg.words.filter(wsPicOk), 4); const n = ws.length; let perm;
    for (let t = 0; t < 30; t++) { perm = shuffle(Array.from({ length: n }, (_, i) => i)); if (perm.every((x, i) => x !== i)) break; }
    o.items = ws.map((w, i) => ({ word: wsPhrase(w), img: libImg(wsWordOf(ws[perm[i]])), num: perm[i] + 1 }));
  } else if (k === 'letters') {
    const pool = wsPick([...new Set(cfg.pool.split('').map((c) => c.toLowerCase()))], 4).sort();
    o.items = pool.map((c, i) => { const up = i % 2 === 0; return { shown: up ? c.toUpperCase() : c, ans: up ? c : c.toUpperCase(), left: i % 2 === 1 }; });
  } else if (k === 'copy') o.items = cfg.items.slice(0, 3);
  else if (k === 'trace') o.lines = cfg.lines.slice(0, 4);
  else if (k === 'listen') o.lines = cfg.lines.slice();
  else if (k === 'colors') {
    const ws = wsPick(cfg.words.filter((w) => WS_COLORS[w]), 5); o.items = ws.map((w) => { const bad = wsPick(Object.keys(WS_COLORS).filter((x) => x !== w), 1)[0]; return { c: w, first: Math.random() < 0.5, bad }; });
  } else if (k === 'sounds') {
    const ws = wsPick(cfg.words.filter(wsPicOk), 3); const letters = cfg.pool.toUpperCase().split('');
    o.items = ws.map((w) => { const L = w[0].toUpperCase(); const opts = shuffle([L, ...wsPick(letters.filter((x) => x !== L), 2)]); return { img: libImg(w), word: w, opts, ans: opts.indexOf(L) }; });
  } else if (k === 'numwords') {
    const ns = wsPick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5); o.items = ns.map((n) => { const bad = wsPick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n), 1)[0]; return { n, bad, first: Math.random() < 0.5 }; });
  } else if (k === 'ordinal') {
    const ns = wsPick([0, 1, 2, 3, 4], 4); o.items = ns.map((i) => { const bad = wsPick([0, 1, 2, 3, 4].filter((x) => x !== i), 1)[0]; return { i, bad, first: Math.random() < 0.5 }; });
  } else if (k === 'shapes') {
    const ws = wsPick(WS_SHAPES, 4); o.items = ws.map((s) => { const bad = wsPick(WS_SHAPES.filter((x) => x !== s), 1)[0]; return { s, bad, first: Math.random() < 0.5 }; });
  } else if (k === 'fill') {
    const ss = wsPick(cfg.sents, 4); o.box = shuffle(ss.map((x) => x[1])); o.items = ss.map(([s, a]) => ({ s, a }));
  } else if (k === 'opp') {
    const ps = wsPick(cfg.pairs, 4); let perm;
    for (let t = 0; t < 30; t++) { perm = shuffle(Array.from({ length: ps.length }, (_, i) => i)); if (perm.every((x, i) => x !== i) || ps.length < 2) break; }
    o.right = perm.map((pi, j) => ({ t: ps[pi][1], letter: 'abcd'[j] })); // العمود الأيمن: الأضداد مخلوطة بأحرف a–d
    o.items = ps.map((p, i) => ({ w: p[0], ans: 'abcd'[perm.indexOf(i)] }));
  }
  return o;
}
function wsUnit(book, u) {
  const cfgs = (WS_CFG[book] || {})[u.u] || [];
  return { u: u.u, title: u.title, blocks: cfgs.map((c, i) => ({ ...wsMake(c), ci: i })) };
}
function wsNew(p, units) {
  return { v: 1, meta: { ...p, tmpl: 'pW', units: units.map((u) => u.u), form: p.form || 'A' }, grammar: [], vocab: [], spelling: [], reading: null, composition: null, ws: { units: units.map((u) => wsUnit(p.grade, u)) } };
}
// توليد محتوى الأسئلة النصية بالذكاء الاصطناعي (توصيل سؤال بإجابة، أضداد، إكمال جمل)؛ وبقية المهارات المصورة تبقى من القوالب. عند أي فشل نبقي المحتوى الجاهز.
const WS_AI_K = new Set(['qa', 'opp', 'fill']);
async function wsAiCfg(c, un, p) {
  if (!WS_AI_K.has(c.k)) return null;
  const base = { unit: un.u, unitTitle: un.title };
  const uw = () => shuffle(un.vocab || []).slice(0, 12);
  let specs;
  if (c.k === 'qa') { const ex = c.pairs.slice(0, 3).map((x) => '"' + x[0] + '"').join(', '); specs = [1, 2, 3, 4].map((i) => ({ ...base, kind: 'qa', target: 'a very simple question a young child can answer, in the style of ' + ex + ' (different question each time; answers clearly different)', words: uw() })); }
  else if (c.k === 'opp') specs = [1, 2, 3, 4, 5].map((i) => ({ ...base, kind: 'opp', target: 'a very common adjective ' + (i === 1 ? 'from this list if possible: ' + c.pairs.map((x) => x[0]).join(', ') : '(different from the others)') + ' and its clear opposite', words: uw() }));
  else specs = c.sents.map(([s0, a]) => ({ ...base, kind: 'picfill', target: a, words: uw() }));
  GEN_META = p;
  try {
    const r = await callSection('prim', specs, {}, p); const it = r.items || [];
    if (c.k === 'qa') {
      const L = it.map((x) => ({ q: norm(x && x.q), a: norm(x && x.a) })).filter((x) => x.q && x.a); const seen = new Set(); const U = L.filter((x) => (seen.has(x.a.toLowerCase()) ? false : (seen.add(x.a.toLowerCase()), true)));
      if (U.length < 3) return null; const pairs = U.slice(0, 4).map((x, i, arr) => [x.q, x.a, arr[(i + 1) % arr.length].a]); return { ...c, pairs };
    }
    if (c.k === 'opp') {
      const seen = new Set(); const pairs = it.map((x) => [norm(x && x.word).toLowerCase(), norm(x && x.opposite).toLowerCase()]).filter((x) => x[0] && x[1] && x[0] !== x[1] && !seen.has(x[0]) && !seen.has(x[1]) && (seen.add(x[0]), seen.add(x[1]), true));
      return pairs.length >= 4 ? { ...c, pairs } : null;
    }
    const sents = it.map((x, i) => { const t = String(c.sents[i][1]); let t0 = norm(x && x.s).replace(/_{2,}|\.{4,}|…+/g, '____'); if (!/____/.test(t0) || new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(t0)) return null; return [t0, t]; }).filter(Boolean);
    return sents.length >= 4 ? { ...c, sents, box: sents.map((x) => x[1]) } : null;
  } catch (e) { return null; } finally { GEN_META = null; }
}
async function wsFillAI(ex, p, onNote) {
  const jobs = []; let fail = 0;
  ex.ws.units.forEach((un, ui) => { const u = C[p.grade].units.find((q) => q.u === un.u); if (!u) return; un.blocks.forEach((b, bi) => { const c = wsBlkCfg(p.grade, un.u, b); if (!c || !WS_AI_K.has(c.k)) return;
    jobs.push((async () => { let cfg = null; for (let t = 0; t < 2 && !cfg; t++) cfg = await wsAiCfg(c, u, p); if (cfg) un.blocks[bi] = { ...wsMake(cfg), ci: b.ci, ai: 1 }; else fail++; })()); }); });
  await Promise.all(jobs); return { n: jobs.length, fail };
}
const wsImgsOf = (f) => (f && f.ws ? f.ws.units.flatMap((u) => u.blocks.flatMap((b) => [...(b.items || []).map((x) => ({ img: x.img }))])) : []);
const wsBlkCfg = (book, u, b) => ((WS_CFG[book] || {})[u] || [])[b.ci];

// ---------- العرض (HTML) ----------
const WS_RUB = [['غير مجتاز', '#e53935', '#fff'], ['متمكن', '#ffe0a3', '#000'], ['متقدم', '#bcd9f5', '#000'], ['متفوق', '#66bb6a', '#000']];
function wsRubric() {
  return `<div class="ws-rub"><div class="ws-rl">التقييم</div><table><tr>${WS_RUB.map((r) => `<th style="background:${r[1]};color:${r[2]}">${r[0]}</th>`).join('')}</tr><tr>${WS_RUB.map(() => '<td></td>').join('')}</tr></table></div>`;
}
function wsSkillHead(k) { return `<div class="ws-sh"><div class="ws-skl"><span class="ws-sb">المهارة</span><div class="ws-sx">${WS_SK[k][0]}.</div></div>${wsRubric()}</div>`; }
const WS_K = (t) => `<span class="ka">${t}</span>`;
function wsBlockHTML(b, ka) {
  const K = (t) => (ka ? WS_K(t) : '');
  let h = '<div class="ws-blk keep">' + wsSkillHead(b.k);
  if (b.k === 'qa') {
    h += '<table class="ws-tb">' + b.items.map((it, i) => { const A = it.first ? it.ok : it.bad; const B = it.first ? it.bad : it.ok; const ca = it.first; return `<tr><td colspan="2" class="ws-q">${i + 1} – ${esc(it.q)}</td></tr><tr><td class="ws-o${ka && ca ? ' ws-ring' : ''}">A. ${esc(A)}</td><td class="ws-o${ka && !ca ? ' ws-ring' : ''}">B. ${esc(B)}</td></tr>`; }).join('') + '</table><div class="ws-n">Circle the correct answer.</div>';
  } else if (b.k === 'tick') {
    h += '<table class="ws-tb ws-tk">' + b.items.map((it, i) => `<tr><td class="ws-s">${i + 1}. ${esc(it.sent)}</td><td class="ws-im">${it.img ? `<img src="${it.img}" alt="">` : ''}</td><td class="ws-ck">${ka && it.ok ? WS_K('✓') : '✓'}</td><td class="ws-ck">${ka && !it.ok ? WS_K('✗') : '✗'}</td></tr>`).join('') + '</table><div class="ws-n">Read the sentence and look at the picture. Circle ✓ if it matches, ✗ if it does not.</div>';
  } else if (b.k === 'picnum') {
    h += `<table class="ws-tb ws-pn"><tr><th>Word (الكلمة)</th><th>Number (الرقم)</th><th>Picture (الصورة)</th></tr>${b.items.map((it, i) => `<tr><td class="ws-s">${i + 1}- ${esc(it.word)}</td><td class="ws-nm2">${K(it.num)}</td><td class="ws-im">${it.img ? `<img src="${it.img}" alt="">` : ''}</td></tr>`).join('')}</table><div class="ws-n">Write the correct number in front of the suitable picture.</div>`;
  } else if (b.k === 'letters') {
    h += '<div class="ws-lt">' + b.items.map((it) => { const bx = `<span class="ws-lb">${K(esc(it.ans))}</span>`; const sh = `<span class="ws-ls">${esc(it.shown)}</span>`; return `<div class="ws-lp">${it.left ? bx + sh : sh + bx}</div>`; }).join('') + '</div><div class="ws-n">Write the missing upper/lower case letter.</div><div class="ws-rw">Rewrite the letters</div><div class="ws-ln"></div><div class="ws-ln"></div>';
  } else if (b.k === 'copy') {
    h += b.items.map((t) => `<div class="ws-cp"><div class="ws-cw">${esc(t)}</div><div class="ws-ln"></div><div class="ws-ln"></div></div>`).join('') + '<div class="ws-n">Copy.</div>';
  } else if (b.k === 'trace') {
    h += b.lines.map((t) => `<div class="ws-tr"><span>${esc(t)}</span></div>`).join('') + '<div class="ws-n">Trace the sentences, then write them on the lines.</div><div class="ws-ln"></div>';
  } else if (b.k === 'listen') {
    h += `<div class="ws-lis">Listen to the teacher and do the actions:</div><ol class="ws-li">${b.lines.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;
  } else if (b.k === 'colors') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td><div class="ws-sw" style="background:${WS_COLORS[it.c]}"></div></td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? it.c : it.bad; const bb = it.first ? it.bad : it.c; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${esc(a)}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${esc(bb)}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the correct color word.</div>';
  } else if (b.k === 'sounds') {
    h += '<div class="ws-n" style="margin-top:6px">Listen to the word and match with letters:</div><table class="ws-tb ws-sn">' + b.items.map((it, i) => `<tr><td class="ws-no">${i + 1} –</td><td class="ws-im">${it.img ? `<img src="${it.img}" alt="">` : ''}</td>${it.opts.map((L, j) => `<td class="ws-lt2${ka && j === it.ans ? ' ws-ring' : ''}">${esc(L)}</td>`).join('')}</tr>`).join('') + '</table>';
  } else if (b.k === 'numwords') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td class="ws-big">${it.n}</td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? WS_NUMW[it.n] : WS_NUMW[it.bad]; const bb = it.first ? WS_NUMW[it.bad] : WS_NUMW[it.n]; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${a}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${bb}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the correct number word.</div>';
  } else if (b.k === 'ordinal') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td class="ws-big">${WS_ORD[it.i][0]}</td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? WS_ORD[it.i][1] : WS_ORD[it.bad][1]; const bb = it.first ? WS_ORD[it.bad][1] : WS_ORD[it.i][1]; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${a}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${bb}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the correct word.</div>';
  } else if (b.k === 'shapes') {
    h += '<table class="ws-tb ws-cl"><tr>' + b.items.map((it) => `<td><svg viewBox="0 0 60 60" width="60" height="60" fill="#cfe3f7" stroke="#222" stroke-width="2.5">${WS_SHAPE_SVG[it.s]}</svg></td>`).join('') + '</tr><tr>' + b.items.map((it) => { const a = it.first ? it.s : it.bad; const bb = it.first ? it.bad : it.s; return `<td class="ws-cw2"><span class="${ka && it.first ? 'ws-ring' : ''}">${a}</span><br><span class="${ka && !it.first ? 'ws-ring' : ''}">${bb}</span></td>`; }).join('') + '</tr></table><div class="ws-n">Circle the name of the shape.</div>';
  } else if (b.k === 'fill') {
    h += `<div class="ws-box">${b.box.map(esc).join(' &nbsp;·&nbsp; ')}</div>` + b.items.map((it, i) => `<div class="ws-fs">${i + 1}. ${esc(it.s).replace('____', ka ? WS_K(esc(it.a)) : '<span class="ws-bl"></span>')}</div>`).join('') + '<div class="ws-n">Complete each sentence with a word from the box.</div>';
  } else if (b.k === 'opp') {
    h += '<table class="ws-tb ws-op"><tr><th>Word</th><th>Write the letter</th><th></th><th>Opposite</th></tr>' + b.items.map((it, i) => `<tr><td class="ws-s">${i + 1}. ${esc(it.w)}</td><td class="ws-nm2">${K(it.ans)}</td><td class="ws-no"></td><td class="ws-s">${b.right[i].letter}. ${esc(b.right[i].t)}</td></tr>`).join('') + '</table><div class="ws-n">Match each word with its opposite. Write the letter.</div>';
  }
  return h + '</div>';
}
function wsBody(ka) {
  const E = EXAM; const m = E.meta; const g = peGrade(m); const gl = m.grade === 'wc2' ? '2<sup>nd</sup>' : '1<sup>st</sup>';
  let h = ka ? keyBanner() : '';
  (E.ws.units || []).forEach((un, ui) => {
    h += `<div class="ws-page${ui || ka ? ' pbreak' : ''}">`;
    h += `<div class="ws-top"><div class="ws-pen">✎</div><div class="ws-tt"><div class="ws-w">Worksheet</div><div class="ws-g">for ${gl} grade</div></div><div class="ws-pen">✎</div></div>`;
    h += `<div class="ws-un"><b>Unit ${un.u}</b><span>${esc(un.title)}</span></div>`;
    h += `<div class="ws-nmrow">Name <span class="ws-u" style="width:46%"></span> Class <span class="ws-u" style="width:22%"></span></div>`;
    if (un.blocks.length) {
      h += `<table class="ws-skt"><tr><th>Skill (المهارة)</th><th>ترجمتها</th></tr>${un.blocks.map((b) => `<tr><td class="en">${WS_SK[b.k][0]}</td><td dir="rtl">${WS_SK[b.k][1]}</td></tr>`).join('')}</table>`;
    }
    h += un.blocks.map((b) => wsBlockHTML(b, ka)).join('');
    h += `<div class="ws-gl">Good luck${m.teacher ? ` &nbsp;&nbsp;&nbsp; T. ${esc(m.teacher)}` : ''}</div></div>`;
  });
  return h;
}
const WS_CSS = `
.ws-page{font-family:'Comic Sans MS','Segoe UI',Arial,sans-serif;color:#000}
.ws-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:2px}.ws-pen{font-size:34px;color:#4a6fb5;width:60px;text-align:center}
.ws-tt{text-align:center;line-height:1.15}.ws-w{font-size:30px;font-weight:700;color:#1e66c0}.ws-g{font-size:24px;font-weight:700;color:#d62828}.ws-g sup{font-size:14px;color:#2e8b2e}
.ws-un{display:flex;gap:26px;align-items:baseline;font-size:24px;font-weight:700;color:#1e66c0;margin:2px 0 6px}.ws-un b{color:#000}
.ws-nmrow{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;font-weight:700;font-size:15px;margin-bottom:8px}.ws-u{display:inline-block;border-bottom:1.5px dotted #000;height:14px;margin-left:6px}
.ws-skt{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:12.5px}.ws-skt th{background:#4a86c8;color:#fff;padding:4px 8px}.ws-skt td{border:1px solid #fff;padding:4px 8px;background:#eaf1fb}
.ws-blk{margin:10px 0 0;padding-top:8px;border-top:1.5px dashed #999;break-inside:avoid;page-break-inside:avoid}
.ws-sh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:6px}
.ws-skl{flex:1}.ws-sb{display:inline-block;background:#3e8e41;color:#fff;font-weight:700;font-size:12px;padding:3px 12px;border-radius:5px;direction:rtl}
.ws-sx{border:1.5px solid #3e8e41;background:#f3faf3;font-size:12px;padding:5px 8px;margin-top:3px;font-family:Arial,sans-serif}
.ws-rub{width:230px;flex:none}.ws-rl{display:inline-block;background:#ffe74a;font-weight:700;font-size:12px;padding:1px 12px;border:1px solid #cdb800;direction:rtl}
.ws-rub table{width:100%;border-collapse:collapse;margin-top:2px;table-layout:fixed}.ws-rub th{font-size:9.5px;border:1px solid #888;padding:2px 1px;direction:rtl}.ws-rub td{border:1px solid #888;height:15px}
.ws-tb{width:100%;border-collapse:collapse;margin-top:6px}.ws-tb td,.ws-tb th{border:1.5px solid #222;padding:5px 8px;vertical-align:middle}
.ws-q{font-weight:700;font-size:16px}.ws-o{font-size:15px;width:50%}.ws-ring,.ws-ring.ka{outline:2px solid #d62828;outline-offset:1px;border-radius:12px}
.ws-n{font-size:11.5px;color:#444;margin:3px 0 0;font-family:Arial,sans-serif;font-style:italic}
.ws-s{font-size:17px;font-weight:700}.ws-im{width:92px;text-align:center}.ws-im img{max-height:64px;max-width:84px;object-fit:contain;display:block;margin:0 auto}
.ws-ck{width:40px;text-align:center;font-size:20px}.ws-pn th{background:#eef2f7;font-size:12px}.ws-nm2{width:90px;text-align:center;font-size:18px;font-weight:700}
.ws-lt{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0 2px}.ws-lp{display:flex}.ws-ls,.ws-lb{display:inline-flex;align-items:center;justify-content:center;width:62px;height:46px;border:1.5px solid #222;font-size:26px;font-weight:700}
.ws-rw{color:#d62828;font-weight:700;font-size:12px;margin-top:6px;text-align:center}.ws-ln{border-bottom:1.5px dotted #666;height:22px;margin-top:4px}
.ws-cw{font-size:22px;font-weight:700;margin-top:6px}.ws-tr{font-size:30px;font-weight:700;line-height:44px;margin-top:2px;border-bottom:1.5px dashed #999;white-space:nowrap;overflow:hidden}
.ws-tr span{color:#fff;-webkit-text-stroke:1.4px #222;text-stroke:1.4px #222;letter-spacing:1px;font-family:Arial Rounded MT Bold,Arial,sans-serif}
.ws-lis{font-weight:700;font-size:15px;color:#d62828;margin:6px 0 2px}.ws-li{font-size:17px;font-weight:700;margin:2px 0 0 22px;padding:0;line-height:1.5}
.ws-cl td{text-align:center;padding:4px}.ws-sw{height:42px;border:1px solid #333}.ws-cw2{font-size:15px;font-weight:700;line-height:1.7}.ws-cw2 span{display:inline-block;padding:0 7px}
.ws-big{font-size:34px;font-weight:700;padding:4px}.ws-sn .ws-no{width:36px;border-right:none;font-weight:700}.ws-lt2{width:70px;text-align:center;font-size:20px;font-weight:700}
.ws-box{display:inline-block;border:1.5px solid #222;border-radius:6px;padding:5px 12px;font-size:16px;font-weight:700;margin:6px 0 4px;background:#fffbe6}.ws-fs{font-size:17px;font-weight:700;line-height:1.9}
.ws-bl{display:inline-block;width:110px;border-bottom:1.5px solid #222}.ws-op .ws-no{width:20px}
.ws-gl{margin-top:16px;font-weight:700;font-size:15px}
.ws-page .ka{color:#d62828;font-weight:700}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + WS_CSS + '</style>');

// ---------- المحرّر ----------
function wsEditor() {
  const E = EXAM; const m = E.meta;
  $('secNav').innerHTML = (E.ws.units || []).map((u) => `<button data-go="ws${u.u}">الوحدة ${ARD(u.u)}</button>`).join('');
  let h = `<div class="card"><h2><span>أوراق العمل — ${esc(peGrade(m).ar)}</span></h2><div class="hint">تُنشأ ورقة عمل لكل وحدة تركّز على المهارة بأسئلة بسيطة جداً وجدول تقييم لكل مهارة وجدول تقييم لكل مهارة (متفوق · متقدم · متمكن · غير مجتاز). احذف المهارات التي لم تُدرَّس، أو أعد توليد مهارة بمحتوى جديد من نفس الوحدة، أو أضف مهارة.</div></div>`;
  (E.ws.units || []).forEach((un, ui) => {
    const book = m.grade; const have = new Set(un.blocks.map((b) => b.ci));
    const avail = ((WS_CFG[book] || {})[un.u] || []).map((c, i) => [c, i]).filter(([, i]) => !have.has(i));
    h += `<div class="card" id="sec-ws${un.u}"><h2><span>الوحدة ${ARD(un.u)} — <span class="en" dir="ltr">${esc(un.title)}</span></span><span class="row" style="gap:6px"><button class="btn sec sm" data-wsu="${ui}">↻ كل المهارات</button></span></h2>`;
    un.blocks.forEach((b, bi) => {
      h += `<div class="it"><div class="it-h" style="justify-content:space-between"><span><b class="en" dir="ltr">${esc(WS_SK[b.k][0])}</b><br><small class="muted">${esc(WS_SK[b.k][1])}</small></span><span class="row" style="gap:6px"><button class="btn sec sm" data-wsr="${ui}.${bi}">↻</button><button class="btn sec sm" data-wsd="${ui}.${bi}">حذف</button></span></div></div>`;
    });
    if (avail.length) h += `<div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px">${avail.map(([c, i]) => `<button class="btn sec sm" data-wsa="${ui}.${i}">＋ ${esc(WS_SK[c.k][1])}</button>`).join('')}</div>`;
    h += '</div>';
  });
  $('edBody').innerHTML = h;
  const done = () => { saveDraft(); wsEditor(); };
  $('edBody').querySelectorAll('[data-wsu]').forEach((x) => { x.onclick = async () => { const ui = +x.dataset.wsu; const un = E.ws.units[ui]; const u = C[m.grade].units.find((q) => q.u === un.u); E.ws.units[ui] = wsUnit(m.grade, u); x.disabled = true; toast('جارٍ التوليد…', 30000); await wsFillAI({ ws: { units: [E.ws.units[ui]] } }, m); done(); }; });
  $('edBody').querySelectorAll('[data-wsr]').forEach((x) => { x.onclick = async () => { const [ui, bi] = x.dataset.wsr.split('.').map(Number); const b = E.ws.units[ui].blocks[bi]; const c = wsBlkCfg(m.grade, E.ws.units[ui].u, b); if (c) { x.disabled = true; const u = C[m.grade].units.find((q) => q.u === E.ws.units[ui].u); const cfg = u && WS_AI_K.has(c.k) ? await wsAiCfg(c, u, m) : null; E.ws.units[ui].blocks[bi] = { ...wsMake(cfg || c), ci: b.ci }; } done(); }; });
  $('edBody').querySelectorAll('[data-wsd]').forEach((x) => { x.onclick = () => { const [ui, bi] = x.dataset.wsd.split('.').map(Number); E.ws.units[ui].blocks.splice(bi, 1); done(); }; });
  $('edBody').querySelectorAll('[data-wsa]').forEach((x) => { x.onclick = () => { const [ui, ci] = x.dataset.wsa.split('.').map(Number); const un = E.ws.units[ui]; const c = ((WS_CFG[m.grade] || {})[un.u] || [])[ci]; if (c) { un.blocks.push({ ...wsMake(c), ci }); un.blocks.sort((a, b) => a.ci - b.ci); } done(); }; });
}

// ---------- Word ----------
function wsDocx(D, ka) {
  const K0 = docxKit(D, 22); const { T, P, fixedW } = K0; const E = EXAM; const m = E.meta; const W = 10300;
  const sb = K0.sb; const allB = { top: sb, bottom: sb, left: sb, right: sb };
  const CTR = D.AlignmentType.CENTER; const RED = 'D62828';
  const cell = (children, o = {}) => new D.TableCell({ children: Array.isArray(children) ? children : [children], columnSpan: o.span, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.nb ? undefined : allB });
  const row = (cells) => new D.TableRow({ cantSplit: true, children: cells });
  const tbl = (cols, rows) => new D.Table({ ...fixedW(cols), rows });
  const img = (src, w, h) => (src ? docxImg(D, src, w, h) : P(' ', { after: 0 }));
  const ans = (t) => T(t, { red: true });
  const kids = []; const A = (...x) => kids.push(...x);
  if (ka) A(P([ans('Answer Key — نموذج الإجابة')], { align: CTR, after: 100 }));
  (E.ws.units || []).forEach((un, ui) => {
    if (ui) A(new D.Paragraph({ children: [new D.PageBreak()] }));
    A(P([T('Worksheet', { size: 40, bold: true, color: '1E66C0' })], { align: CTR, after: 0 }), P([T(`for ${m.grade === 'wc2' ? '2nd' : '1st'} grade`, { size: 30, bold: true, color: RED })], { align: CTR, after: 40 }));
    A(P([T(`Unit ${un.u}   `, { size: 32, bold: true }), T(un.title, { size: 32, bold: true, color: '1E66C0' })], { after: 60 }));
    A(P('Name: ......................................................     Class: ..................', { after: 100 }));
    if (un.blocks.length) A(tbl([5200, 5100], [row([cell(P([T('Skill (المهارة)', { bold: true })], { after: 0 }), { fill: 'BFD6F0', w: 5200 }), cell(P([T('ترجمتها', { bold: true, rtl: true })], { after: 0, align: CTR }), { fill: 'BFD6F0', w: 5100 })]), ...un.blocks.map((b) => row([cell(P(WS_SK[b.k][0], { after: 0 })), cell(P([T(WS_SK[b.k][1], { rtl: true })], { after: 0, rtl: true, align: D.AlignmentType.RIGHT }))]))]));
    un.blocks.forEach((b) => {
      A(P(' ', { after: 40 }));
      A(tbl([5600, 4700], [row([cell(P([T('المهارة: ', { bold: true, rtl: true, color: '2E7D32' }), T(WS_SK[b.k][0], { size: 20 })], { after: 0 })), cell(P([T('التقييم:  متفوق ☐   متقدم ☐   متمكن ☐   غير مجتاز ☐', { size: 18, rtl: true })], { after: 0, rtl: true }))])]));
      const N = (t) => A(P([T(t, { italics: true, size: 18 })], { after: 40 }));
      if (b.k === 'qa') { b.items.forEach((it, i) => { const a1 = it.first ? it.ok : it.bad; const b1 = it.first ? it.bad : it.ok; A(P([T(`${i + 1} – ${it.q}`, { bold: true })], { after: 20, keep: true }), P([T(`A. ${a1}`), ...(ka && it.first ? [ans('  ◯')] : []), T('        '), T(`B. ${b1}`), ...(ka && !it.first ? [ans('  ◯')] : [])], { after: 60 })); }); N('Circle the correct answer.'); }
      else if (b.k === 'tick') { A(tbl([5200, 2200, 1450, 1450], b.items.map((it, i) => row([cell(P([T(`${i + 1}. ${it.sent}`, { bold: true })], { after: 0 })), cell([img(it.img, 70, 55)]), cell(P([ka && it.ok ? ans('✓') : T('✓')], { align: CTR, after: 0 })), cell(P([ka && !it.ok ? ans('✗') : T('✗')], { align: CTR, after: 0 }))])))); N('Circle ✓ if the sentence matches the picture, ✗ if it does not.'); }
      else if (b.k === 'picnum') { A(tbl([4100, 2000, 4200], [row([cell(P([T('Word (الكلمة)', { bold: true })], { after: 0 })), cell(P([T('Number (الرقم)', { bold: true })], { after: 0, align: CTR })), cell(P([T('Picture (الصورة)', { bold: true })], { after: 0, align: CTR }))]), ...b.items.map((it, i) => row([cell(P([T(`${i + 1}- ${it.word}`, { bold: true })], { after: 0 })), cell(P([ka ? ans(String(it.num)) : T(' ')], { align: CTR, after: 0 })), cell([img(it.img, 70, 55)])]))])); N('Write the correct number in front of the suitable picture.'); }
      else if (b.k === 'letters') { A(tbl([2500, 2500, 2500, 2800], [row(b.items.map((it) => cell(P([T(it.left ? (ka ? '' : '  ') : it.shown, { size: 36, bold: true }), ka ? ans(it.left ? it.ans + ' ' : it.ans) : T(''), T(it.left ? it.shown : '', { size: 36, bold: true })], { align: CTR, after: 0 }))))])); N('Write the missing upper/lower case letter.'); A(P('..........................................................................................................', { after: 40 })); }
      else if (b.k === 'copy') { b.items.forEach((t) => A(P([T(t, { size: 36, bold: true })], { after: 20 }), P('..........................................................................................', { after: 20 }), P('..........................................................................................', { after: 40 }))); N('Copy.'); }
      else if (b.k === 'trace') { b.lines.forEach((t) => A(P([T(t, { size: 40, bold: true, color: 'BBBBBB' })], { after: 60 }))); N('Trace the sentences, then write them on the line.'); A(P('..........................................................................................................', { after: 40 })); }
      else if (b.k === 'listen') { A(P([T('Listen to the teacher and do the actions:', { bold: true, color: RED })], { after: 40 })); b.lines.forEach((t, i) => A(P([T(`${i + 1}- ${t}`, { size: 28, bold: true })], { after: 20 }))); }
      else if (b.k === 'colors' || b.k === 'numwords' || b.k === 'ordinal' || b.k === 'shapes') {
        const top = (it) => (b.k === 'colors' ? { t: it.c } : b.k === 'numwords' ? { t: String(it.n) } : b.k === 'ordinal' ? { t: WS_ORD[it.i][0] } : { t: it.s });
        const ok = (it) => (b.k === 'colors' ? it.c : b.k === 'numwords' ? WS_NUMW[it.n] : b.k === 'ordinal' ? WS_ORD[it.i][1] : it.s);
        const bad = (it) => (b.k === 'colors' ? it.bad : b.k === 'numwords' ? WS_NUMW[it.bad] : b.k === 'ordinal' ? WS_ORD[it.bad][1] : it.bad);
        const cw = Math.floor(W / b.items.length);
        A(tbl(b.items.map(() => cw), [row(b.items.map((it) => cell(P([T(b.k === 'colors' ? '████' : b.k === 'shapes' ? '' : top(it).t, { size: 32, bold: true, color: b.k === 'colors' ? WS_COLORS[it.c].slice(1).toUpperCase() : undefined })], { align: CTR, after: 0 })))), row(b.items.map((it) => { const a1 = it.first ? ok(it) : bad(it); const b1 = it.first ? bad(it) : ok(it); return cell([P([ka && it.first ? ans(a1) : T(a1)], { align: CTR, after: 0 }), P([ka && !it.first ? ans(b1) : T(b1)], { align: CTR, after: 0 })]); }))]));
        N(b.k === 'shapes' ? 'Circle the correct name of the shape (shape names shown for each box).' : 'Circle the correct word.');
        if (b.k === 'shapes') A(P([T('Shapes: ' + b.items.map((it) => it.s).join(' – '), { size: 18 })], { after: 40 }));
      }
      else if (b.k === 'sounds') { A(tbl([700, 2200, 2400, 2400, 2600], b.items.map((it, i) => row([cell(P([T(`${i + 1} –`)], { after: 0 })), cell([img(it.img, 70, 55)]), ...it.opts.map((L, j) => cell(P([ka && j === it.ans ? ans(L) : T(L, { size: 30, bold: true })], { align: CTR, after: 0 })))])))); N('Listen to the word and match with letters.'); }
      else if (b.k === 'fill') { A(P([T(b.box.join('   ·   '), { bold: true })], { after: 40 })); b.items.forEach((it, i) => A(P([T(`${i + 1}. ` + it.s.replace('____', ka ? '' : '__________'), { size: 26, bold: true }), ...(ka ? [ans(` (${it.a})`)] : [])], { after: 40 }))); N('Complete each sentence with a word from the box.'); }
      else if (b.k === 'opp') { A(tbl([4000, 2300, 4000], b.items.map((it, i) => row([cell(P([T(`${i + 1}. ${it.w}`, { bold: true })], { after: 0 })), cell(P([ka ? ans(it.ans) : T(' ')], { align: CTR, after: 0 })), cell(P([T(`${b.right[i].letter}. ${b.right[i].t}`, { bold: true })], { after: 0 }))])))); N('Match each word with its opposite. Write the letter.'); }
    });
    A(P([T('Good luck' + (m.teacher ? '      T. ' + m.teacher : ''), { bold: true })], { before: 200 }));
  });
  return kids;
}

const PE_CSS = `
.sheet .pe-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.sheet .pe-ar{direction:rtl;text-align:right;font-size:11pt;line-height:1.5;order:3}
.sheet .pe-top .logo{height:52px;order:2}
.sheet .pe-book{order:1;font-weight:800;font-size:15pt;line-height:1.2}.sheet .pe-book small{display:block;font-weight:400;font-size:9.5pt}
.sheet .pe-hr{border:0;border-top:2px solid #000;margin:6px 0 10px}
.sheet .pe-cbox{border:1.3px solid #000;margin:6px 8% 10px;padding:6px;text-align:center;line-height:1.9}
.sheet .pe-ibox{border:1.3px solid #000;margin:0 8% 12px;padding:6px 10px;direction:rtl;text-align:right;line-height:2.1}
.sheet table.pe-mt{width:100%;border-collapse:collapse;margin:6px 0 12px}.sheet table.pe-mt th,.sheet table.pe-mt td{border:1px solid #000;padding:9px 6px;text-align:center;font-size:13pt}
.sheet .pe-sig{direction:rtl;text-align:right;line-height:2.3;margin-top:6px}.sheet .pe-tch{text-align:center;margin-top:8px}
.sheet .pe-title{text-align:center;border-bottom:1.5px solid #000;padding-bottom:4px;margin-bottom:12px}
.sheet .pe-inst{border:1.5px solid #000;border-radius:22px;margin:4px 6% 14px;padding:10px 18px;direction:rtl;text-align:right;line-height:2}
.sheet table.pe-st2,.sheet table.pe-mt2{width:100%;border-collapse:collapse;margin-bottom:14px}
.sheet table.pe-st2 td,.sheet table.pe-mt2 td,.sheet table.pe-mt2 th{border:1px solid #000;padding:6px;text-align:right;height:22px}
.sheet table.pe-st2 td.l{background:#eee;width:18%}
.sheet table.pe-mt2 th{background:#ddd;text-align:center}.sheet table.pe-mt2 td{height:34px}.sheet table.pe-mt2 td.q{text-align:center;font-weight:700;font-family:'Times New Roman',serif}
.sheet table.pe-mt2 td.w{vertical-align:top;font-size:9pt}.sheet table.pe-mt2 tr.tot td{background:#ddd;text-align:center}
.sheet table.pe-gt{width:100%;border-collapse:collapse;margin-bottom:4px}.sheet table.pe-gt td{border:1px solid #000;text-align:center;padding:3px;font-size:10pt}.sheet table.pe-gt td.l{background:#eee}.sheet table.pe-gt tr.e td{height:24px}
.sheet .pe-l1{text-align:center;border-bottom:1px solid #000;padding:2px 0}.sheet .pe-l2{text-align:right;direction:rtl;padding:4px 0 8px;border-bottom:1.5px solid #000;margin-bottom:6px}
.sheet .pe-eh{display:flex;justify-content:space-between}.sheet .pe-eh .r{font-size:11.5pt;line-height:1.6}.sheet .pe-ec{text-align:center;font-size:11.5pt}
.sheet .pe-sh{display:flex;justify-content:space-between;align-items:center;font:700 14.5pt/1.3 'Times New Roman',serif;margin:12px 0 4px}
.sheet .pe-st{font-weight:700;margin:6px 0 6px 22px}
.sheet .pe-ct{text-align:center;font-weight:700}.sheet .pe-ct2{text-align:center;font-size:13pt}.sheet .pe-hw{text-align:center;font-weight:700;margin:4px 0 8px}
.sheet .pe-line{border-bottom:1px dotted #000;height:26px;margin:0 6px}
.sheet .pe-dots{letter-spacing:1px}
.sheet table.pe-match{width:100%;border-collapse:collapse}.sheet table.pe-match td,.sheet table.pe-match th{border:1px solid #000;padding:5px 7px;font-family:'Comic Sans MS','Segoe Print',Arial,sans-serif;font-size:11.5pt}.sheet table.pe-match th{background:#ddd}.sheet table.pe-match td.c{text-align:center}
.sheet .pe-rr{margin:8px 0 0 22px;font-size:13pt}.sheet .pe-rra{margin:4px 0 4px 40px}
.sheet table.pe-opp{width:100%;border-collapse:collapse;margin-top:4px}.sheet table.pe-opp td{border:1px solid #000;padding:5px 8px;width:50%}
.sheet .pe-box{border:1.5px solid #000;margin:6px auto 8px;padding:5px 14px;text-align:center;font-weight:700;width:max-content;max-width:90%}
.sheet .pe-para{border:1.5px solid #000;margin:4px 6%;padding:6px 14px;line-height:2}.sheet .pe-para .t{text-align:center;font-weight:700}.sheet .pe-para p{margin:0;text-indent:40px}
.sheet table.pe-ps,.sheet table.pe-pf,.sheet table.pe-vp,.sheet table.pe-sp,.sheet table.pe-sp2{width:100%;border-collapse:collapse;table-layout:fixed}
.sheet table.pe-ps td,.sheet table.pe-pf td,.sheet table.pe-vp td,.sheet table.pe-sp td,.sheet table.pe-sp2 td{border:1px solid #000;text-align:center;padding:4px;vertical-align:middle;font-size:11.5pt}
.sheet td.im img,.sheet .im img{max-width:100%;max-height:92px;object-fit:contain}.sheet .pe-noimg{display:inline-block;width:80px;height:80px;border:1px dashed #999}
.sheet table.pe-pf .im{height:100px;display:flex;align-items:center;justify-content:center}
.sheet table.pe-vp tr.a td{height:28px}.sheet table.pe-vp td.x{border:0}
.sheet table.pe-sp tr.w td{font-size:13pt;letter-spacing:1px}
.sheet .pe-spl{display:flex;align-items:center;gap:24px}.sheet .pe-lb{border:1.5px solid #000;padding:2px 14px;font-weight:700;font-size:14pt}
.sheet table.pe-sp2 .w{font-weight:700;margin-top:2px;letter-spacing:1px}.sheet table.pe-sp2 tr.l td{font-weight:700}
.sheet table.pe-tx{width:100%;border-collapse:collapse}.sheet table.pe-tx td{vertical-align:top;width:50%}.sheet table.pe-tx .qq{margin-top:6px;font-weight:700}.sheet table.pe-tx .oo{margin-left:22px}
.sheet .pe-txt{border:2.5px solid #000;padding:6px 10px;font-size:10.5pt;line-height:1.35}.sheet .pe-txt .tt{text-align:center;font-weight:800;font-size:12pt}
.sheet table.pe-df{width:100%;border-collapse:collapse}.sheet table.pe-df td,.sheet table.pe-df th{border:1px solid #000;padding:5px 8px}.sheet table.pe-df th{background:#eee}
.sheet .pe-g{margin:3px 0 3px 18px;font-size:12.5pt}
.sheet .pe-end{text-align:center;margin-top:18px;line-height:1.6}
`;

// ---------- Word ----------
function peDocx(D, ka) {
  if (EXAM.meta.tmpl === 'pW') return wsDocx(D, ka);
  if (EXAM.meta.tmpl === 'pC') return peDocxC(D, ka);
  const K0 = docxKit(D, 22); const { T, P, fixedW, noB, fracCell } = K0;
  const E = EXAM; const m = E.meta; const A = m.tmpl === 'pA'; const Pr = E.prim || { qa: [], ps: [], pf: [], opp: [], text: null }; const O = peOrders(E);
  const CTR = D.AlignmentType.CENTER; const RIGHT = D.AlignmentType.RIGHT; const W = 10300;
  const sb = K0.sb; const nb = K0.nb; const allB = { top: sb, bottom: sb, left: sb, right: sb }; const NB = { top: nb, bottom: nb, left: nb, right: nb };
  const red = (t, o = {}) => T(t, { ...o, red: true });
  const ar = (t, o = {}) => T(t, { rtl: true, ...o });
  const kids = [];
  const cell = (children, o = {}) => new D.TableCell({ children: Array.isArray(children) ? children : [children], columnSpan: o.span, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || allB, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined });
  const row = (cells, o = {}) => new D.TableRow({ cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined, children: cells });
  const tbl = (cols, rows, o = {}) => new D.Table({ ...fixedW(cols), borders: o.borders, visuallyRightToLeft: o.rtl, rows });
  const pAr = (t, o = {}) => P([ar(t, o)], { align: o.align || RIGHT, rtl: true, after: o.after ?? 40 });
  const pC = (runs, o = {}) => P(Array.isArray(runs) ? runs : [T(runs, o)], { align: CTR, after: o.after ?? 40, keep: true });
  const img = (it, w, h) => (it && it.img ? docxImg(D, it.img, w, h) : P(' ', { after: 0 }));
  const dots = '…………………';
  const sh = (i, mark) => kids.push(tbl([W - 760, 760], [row([cell([new D.Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: [new D.TextRun({ text: PE_ROMAN[i] + '. ', font: 'Times New Roman', size: 29, bold: true }), new D.TextRun({ text: PE_QS[i] + ':', font: 'Times New Roman', size: 29, bold: true, underline: {} })] })], { borders: NB }), fracCell(mark)])], { borders: noB }));
  const st = (t) => kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 60, after: 80 }, indent: { left: 300 }, children: [new D.TextRun({ text: t, font: 'Arial', size: 22, bold: true, underline: {} })] }));
  const boxP = (t) => kids.push(tbl([2000, 6300, 2000], [row([cell(P('', { after: 0 }), { borders: NB }), cell(pC([T(t, { bold: true })], { after: 20 })), cell(P('', { after: 0 }), { borders: NB })])], { borders: noB }));
  const gap = () => kids.push(P('', { after: 60 }));
  const g = peGrade(m); const t = peTerm(m); const y = peYear(m) || '144…';
  if (ka) kids.push(P([red(`Answer Key${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''} — نموذج الإجابة`, { size: 26 })], { align: CTR, after: 100 }));
  else {
    // الغلاف
    kids.push(tbl([3600, 2600, 4100], [row([
      cell([P([T(C[m.grade].name, { bold: true, size: 30 })], { after: 0 }), P([T(m.school || schoolDef(m), { size: 18 })], { after: 0 })], { borders: NB }),
      cell([docxImg(D, LOGO, 104, 56)], { borders: NB }),
      cell([`التاريخ:    /    / ${y}هـ`, `الصف: ${g.ar}`, `الزمن: ${m.time || 'ساعة ونصف'}`, 'المادة: اللغة الإنجليزية'].map((x) => pAr(x, { after: 0, size: 21 })), { borders: NB }),
    ])], { borders: noB }));
    kids.push(P('', { after: 120, border: { bottom: { style: D.BorderStyle.SINGLE, size: 12, color: '000000' } } }));
    if (A) {
      kids.push(tbl([1000, 8300, 1000], [row([cell(P(''), { borders: NB }), cell([`أسئلة اختبار مادة اللغة الإنجليزية للصف ${g.ar}`, `للعام الدراسي ${y} هـ`, `الفصل الدراسي ${t.ar}`, 'عدد الأوراق: ......'].map((x) => pAr(x, { align: CTR, after: 60, bold: true }))), cell(P(''), { borders: NB })])], { borders: noB }));
      gap();
      kids.push(tbl([1000, 8300, 1000], [row([cell(P(''), { borders: NB }), cell(['اسم الطالب: ............................................................................', 'رقم الجلوس: .......................................................................', 'اليوم: ...........................................', `التاريخ: ......... / ......... / ${y} هـ`, 'الزمن: ..............................'].map((x) => pAr(x, { after: 100, bold: true }))), cell(P(''), { borders: NB })])], { borders: noB }));
      gap();
      kids.push(tbl([1200, 4900, 1600, 2600], [row(['', 'Questions', 'Mark', "Student's mark"].map((x) => cell(pC([T(x, { bold: true, size: 26 })], { after: 0 }))), { h: 560 }),
        ...PE_QS.map((q, i) => row([cell(pC(`Q${i + 1}`, { size: 24, after: 0 })), cell(pC(q, { size: 26, after: 0 })), cell(pC([T(String(PE_MK[i]), { bold: true, size: 26 })], { after: 0 })), cell(P(''))], { h: 600 })),
        row([cell(pC([T('Total :', { bold: true, size: 26 })], { after: 0 }), { span: 2 }), cell(pC([T('40', { bold: true, size: 26 })], { after: 0 })), cell(P(''))], { h: 600 })]));
      gap();
      ['المصحح: ..................................................... التوقيع: ...........................', 'المراجع: ..................................................... التوقيع: ...........................'].forEach((x) => kids.push(pAr(x, { after: 160, bold: true })));
      kids.push(pAr('معلم المادة: ' + (m.teacher || '............................'), { align: CTR, bold: true, color: 'C00000' }));
    } else {
      kids.push(pAr(`الاختبار النهائي لمادة اللغة الإنجليزية – الصف ${g.ar} – الفصل الدراسي ${t.ar} (${roundAr(m)}${isAltM(m) ? ' – الاختبار البديل' : ''}) لعام ${y} هـ`, { align: CTR, bold: true, after: 160 }));
      kids.push(tbl([700, 8900, 700], [row([cell(P(''), { borders: NB }), cell(['عزيزي الطالب:', '- استعن بالله ثم أجب عن الأسئلة', '- فضلاً تأكد من كتابة اسمك الرباعي ورقم الجلوس', '- الإجابة باللون الأزرق فقط'].map((x, i) => pAr(x, { after: 60, bold: !i }))), cell(P(''), { borders: NB })])], { borders: noB }));
      gap();
      const L = (x) => cell(pAr(x, { after: 0, bold: true }), { fill: 'EEEEEE' }); const Cc = (x) => cell(pAr(x || '', { after: 0 }));
      kids.push(tbl([1900, 2800, 2800, 2800], [row([L('اسم الطالب رباعياً'), new D.TableCell({ columnSpan: 3, borders: allB, children: [P('')] })], { h: 420 }), row([L('رقم الجلوس:'), Cc(''), Cc('الصف: ' + g.ar), Cc('المادة: اللغة الإنجليزية')], { h: 420 }), row([L('اليوم:'), new D.TableCell({ columnSpan: 3, borders: allB, children: [pAr(`التاريخ: ...... / ...... / ${y} هـ`, { after: 0 })] })], { h: 420 })], { rtl: true }));
      gap();
      const H = (x) => cell(pAr(x, { align: CTR, after: 0, bold: true, size: 20 }), { fill: 'DDDDDD' });
      kids.push(tbl([2300, 1200, 2900, 1300, 1300, 1300], [row(['السؤال', 'الدرجة رقماً', 'الدرجة كتابة', 'المصحح وتوقيعه', 'المراجع وتوقيعه', 'المدقق وتوقيعه'].map(H), { h: 500 }),
        ...PE_QS.map((q) => row([cell(pC([new D.TextRun({ text: q, font: 'Times New Roman', size: 24, bold: true })], { after: 0 })), Cc(''), cell(pAr('فقط', { after: 0, size: 18 })), Cc(''), Cc(''), Cc('')], { h: 620 })),
        row([H('المجموع'), cell(pC([T('40', { bold: true })], { after: 0 }), { fill: 'DDDDDD' }), cell(pAr('فقط', { after: 0, size: 18 }), { fill: 'DDDDDD' }), Cc(''), Cc(''), Cc('')], { h: 620 })], { rtl: true }));
    }
    kids.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    // رأس الصفحة الثانية
    if (A) {
      const L = (x) => cell(pAr(x, { align: CTR, after: 0, bold: true, size: 18 }), { fill: 'EEEEEE' }); const Cc = (x, o) => cell(pAr(x || '', { align: CTR, after: 0, ...o }));
      kids.push(tbl(Array(8).fill(1287), [row([L('الدرجة رقماً'), Cc('40', { bold: true }), L('الدرجة كتابة'), Cc('درجة فقط', { size: 18 }), L('اسم المصحح'), L('توقيعه'), L('اسم المراجع'), L('توقيعه')]), row(Array(8).fill(0).map(() => Cc('')), { h: 420 })], { rtl: true }));
      kids.push(pAr(`اختبار اللغة الإنجليزية نهائي – ${roundAr(m)}${isAltM(m) ? ' (البديل)' : ''} – للصف ${g.ar} – الفصل الدراسي ${t.ar} ${y}هـ`, { align: CTR, after: 40, size: 24 }));
      kids.push(new D.Paragraph({ bidirectional: true, alignment: RIGHT, spacing: { after: 80 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 10, color: '000000' } }, children: [ar('اسم الطالب: ........................................................   الفصل: ..................', { size: 22 })] }));
    } else {
      kids.push(P([T(g.en), new D.TextRun({ text: 'Time: An hour and a half', font: 'Arial', size: 22, break: 1 }), new D.TextRun({ text: 'Number of papers: ......', font: 'Arial', size: 22, break: 1 })], { align: RIGHT, after: 40 }));
      kids.push(new D.Paragraph({ alignment: CTR, spacing: { after: 100 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 10, color: '000000' } }, children: [T(`Final Exam – ${t.en} Term – ${y} AH${showForm(m) ? ' — ' + FORM_EN[m.form || 'A'] : ''}`)] }));
    }
  }
  if (coverAny() && !ka) { kids.length = 0; coverDocx(D, kids); }
  // I
  if (Pr.qa.length) {
    sh(0, 7); st('A- Match the questions with the correct answers:');
    kids.push(tbl([5150, 700, 4450], [...(A ? [] : [row(['A', '', 'B'].map((x) => cell(pC([T(x, { bold: true })], { after: 0 }), { fill: 'DDDDDD' })))]), ...Pr.qa.map((q, i) => { const j = O.qa[i]; return row([cell(P(`${i + 1}. ${q.q}`, { after: 0 })), cell(pC(ka ? [red(String(j + 1))] : '', { after: 0 })), cell(P(Pr.qa[j].a, { after: 0 }))], { h: 380 }); })]));
  }
  // II
  const c = E.composition;
  if (c || A) {
    sh(1, 7);
    if (c && c.mode === 'words') {
      kids.push(pC([new D.TextRun({ text: `A. Write a short paragraph about ${c.title || 'yourself'}.`, font: 'Arial', size: 24, bold: true, underline: {} })]));
      kids.push(pC([new D.TextRun({ text: 'Use the helping words to help you :', font: 'Arial', size: 24, underline: {} })]));
      kids.push(pC([T((c.words || []).join(' – '), { bold: true })], { after: 100 }));
      if (ka) kids.push(P([red(c.model || '')], { after: 80 })); else for (let i = 0; i < 6; i++) kids.push(P(''.padEnd(140, '.'), { after: 60, keep: i < 5 }));
    } else if (c) {
      st(`A- Complete the paragraph about ${c.title}. Use the words from the box.`);
      boxP(O.cb.map((k) => c.answers[k]).join(' – '));
      const parts = String(c.paragraph || '').split(/_{2,}/); const runs = [];
      parts.forEach((s, i) => { runs.push(T(s)); if (i < parts.length - 1) runs.push(ka ? red(c.answers[i] || '') : T(dots)); });
      kids.push(tbl([700, 8900, 700], [row([cell(P(''), { borders: NB }), cell([pC([T(c.title || '', { bold: true })], { after: 40 }), new D.Paragraph({ spacing: { line: 400, after: 40 }, indent: { firstLine: 500 }, children: runs })]), cell(P(''), { borders: NB })])], { borders: noB }));
    }
    if (A) {
      const dos = E.grammar.filter((x) => x.kind === 'do');
      if (dos.length) { st('B. Rearrange the words to form sentences:'); dos.forEach((it, i) => { kids.push(P(`${i + 1}- ${(it.chunks || []).join(' – ')}`, { keep: true, indent: 300, after: 60 })); kids.push(ka ? P([red(it.answer)], { indent: 600, after: 80 }) : P(''.padEnd(130, '.'), { after: 100, indent: 300 })); }); }
      if (Pr.opp.length) { st('C. Write the opposite :'); kids.push(tbl([5150, 5150], [row(Pr.opp.map((o, i) => cell(P([T(`${i + 1}- ${o.word} # `), ka ? red(o.opposite) : T(dots)], { after: 0 }))), { h: 380 })])); }
    }
  }
  // III
  if (Pr.ps.length || Pr.pf.length || Pr.text) {
    sh(2, 7);
    if (Pr.ps.length) {
      st('A- Read the sentences then match them with the correct pictures:');
      const n = Pr.ps.length; const cw = Math.floor(W / n);
      kids.push(tbl(Array(n).fill(cw), [row(Pr.ps.map((it) => cell(img(it, 110, 85))), { h: 1400 }), row(Pr.ps.map((it) => cell((it.sents || []).map((s, j) => P([ka && j === it.ans ? red(`${'ab'[j]}- ${s}`) : T(`${'ab'[j]}- ${s}`, { size: 20 })], { align: CTR, after: 20 })))))]));
    }
    if (Pr.pf.length) {
      gap(); st('B- Read and complete. Use the words in the box:');
      const words = [...Pr.pf.map((x) => x.word), O.pfX]; boxP(O.pfBox.map((k) => words[k]).join(' – '));
      const n = Pr.pf.length; const cw = Math.floor(W / n);
      kids.push(tbl(Array(n).fill(cw), [row(Pr.pf.map((it) => cell([img(it, 110, 90), (() => { const ps = String(it.s || '').split(/_{2,}/); const runs = []; ps.forEach((s, i) => { runs.push(T(s, { size: 21 })); if (i < ps.length - 1) runs.push(ka ? red(it.word) : T(dots)); }); return P(runs, { align: CTR, after: 20 }); })()])))]));
    }
    if (Pr.text) {
      const tx = Pr.text; gap(); st('B- Look at the text and choose the best option.');
      const qs = tx.mcq.flatMap((q, i) => [P([T(`${i + 1}- `, { bold: true }), new D.TextRun({ text: q.stem, font: 'Arial', size: 22, bold: true, underline: {} })], { after: 20, keep: true }), ...q.options.map((o, j) => P([ka && j === q.ans ? red(`${'abc'[j]}- ${o}`) : T(`${'abc'[j]}- ${o}`)], { indent: 300, after: 20, keep: true }))]);
      const thick = { style: D.BorderStyle.SINGLE, size: 18, color: '000000' };
      kids.push(tbl([5150, 5150], [row([cell(qs, { borders: NB }), cell([pC([T(tx.title, { bold: true, size: 24 })], { after: 40 }), ...(tx.lines || []).map((l) => P(l, { size: 19, after: 10 }))], { borders: { top: thick, bottom: thick, left: thick, right: thick } })])], { borders: noB }));
    }
  }
  // IV
  const gm = E.grammar.filter((x) => x.kind === 'mcq');
  if (gm.length) {
    sh(3, 7); st('A- Choose the correct answer:');
    gm.forEach((q, i) => {
      const parts = String(q.stem || '').split(/_{2,}/); const opt = [T('(', { bold: true })]; q.options.forEach((o, j) => { if (j) opt.push(T(' – ', { bold: true })); opt.push(ka && j === q.ans ? red(o) : T(o, { bold: true })); }); opt.push(T(')', { bold: true }));
      const runs = [T(`${i + 1}. `, { bold: true })]; if (parts.length > 1) { runs.push(T(parts[0])); runs.push(...opt); runs.push(T(parts.slice(1).join(' '))); } else { runs.push(T(parts[0] + ' ')); runs.push(...opt); }
      kids.push(P(runs, { indent: 300, after: 40 }));
    });
  }
  // V
  const pics = E.vocab.filter((x) => x.kind === 'picture'); const defs = E.vocab.filter((x) => x.kind === 'match');
  if (pics.length) {
    sh(4, 7); st('A- Write the words under the correct pictures:'); boxP(O.vb.map((k) => pics[k].word).join(' – '));
    const per = pics.length > 5 ? 4 : pics.length; const cw = Math.floor(W / per); const rows = [];
    for (let i = 0; i < pics.length; i += per) { const r = pics.slice(i, i + per); const pad = (arr) => arr.concat(Array(per - r.length).fill(0).map(() => cell(P(''), { borders: NB }))); rows.push(row(pad(r.map((it) => cell(img(it, 100, 80)))), { h: 1350 })); rows.push(row(pad(r.map((it) => cell(pC(ka ? [red(it.word)] : '', { after: 0 })))), { h: 420 })); }
    kids.push(tbl(Array(per).fill(cw), rows));
  }
  if (defs.length) {
    gap(); st('B- Fill in the blanks with the words from the box.');
    const words = [...defs.map((x) => x.word), O.dX];
    kids.push(tbl([W], [row([cell(pC([T(O.dBox.map((k) => words[k]).join(' – '), { bold: true })], { after: 0 }), { fill: 'EEEEEE' })]), ...defs.map((d, i) => row([cell(P([T(`${i + 1}- `), ka ? red(d.word) : T(dots), T(` : ${d.meaning}`)], { after: 0 }))], { h: 380 }))]));
  }
  // VI
  const sp = E.spelling;
  if (sp.length) {
    sh(5, 5);
    const gw = (it) => { const s = String(it.gapped || ''); const k = s.indexOf('_'); return k < 0 ? [T(s, { bold: true })] : [T(s.slice(0, k), { bold: true }), ka ? red(it.letter) : T('__', { bold: true }), T(s.slice(k + 1), { bold: true })]; };
    if (A) {
      kids.push(new D.Paragraph({ keepNext: true, spacing: { before: 60, after: 80 }, indent: { left: 300 }, children: [new D.TextRun({ text: 'A- Fill in the missing letters:', font: 'Arial', size: 22, bold: true, underline: {} }), T('          '), T(`  ${O.sp.map((k) => sp[k].letter).join(' – ')}  `, { bold: true, size: 28 })] }));
      const cw = Math.floor(W / sp.length);
      kids.push(tbl(Array(sp.length).fill(cw), [row(sp.map((it) => cell(img(it, 100, 80))), { h: 1350 }), row(sp.map((it) => cell(pC(gw(it), { after: 0 }))), { h: 420 })]));
    } else {
      st('A- Choose the correct missing letters:');
      const rows = []; for (let i = 0; i < sp.length; i += 5) { const r = sp.slice(i, i + 5); rows.push(row(r.map((it) => new D.TableCell({ columnSpan: 2, borders: allB, children: [img(it, 90, 70), pC(gw(it), { after: 0 })] })), { h: 1500 })); rows.push(row(r.flatMap((it) => (it.altFirst ? [it.alt, it.letter] : [it.letter, it.alt]).map((l) => cell(pC(ka && l === it.letter ? [red(l)] : [T(l, { bold: true })], { after: 0 })))))); }
      kids.push(tbl(Array(10).fill(1030), rows));
    }
  }
  if (!ka) { kids.push(P('', { after: 200 })); ['END OF QUESTIONS', 'BEST OF LUCK', ...(m.teacher ? [m.teacher] : [])].forEach((x) => kids.push(pC([T(x, { bold: true })], { after: 20 }))); }
  return kids;
}

document.head.insertAdjacentHTML('beforeend', '<style>' + PE_CSS + PC_CSS + '</style>');

// ===================== لغتي: اختبار وفق جدول المواصفات =====================
// جدول المواصفات لكل صف وفصل (من ملفات المواصفات الرسمية): مكوّنات المقرر (فهم المقروء، الصنف اللغوي، الوظيفة النحوية،
// الأسلوب اللغوي، الرسم الإملائي، الرسم الكتابي) ودرجاتها، ودروس كل مكوّن وأهدافها بمستويات المعرفة والتطبيق والاستدلال.
// كل فقرة مرتبطة بمكوّن ودرس وهدف ومستوى — والذكاء الاصطناعي يكتب الفقرة فقط.
/*@@include data/ar_book.js@@*/
/*@@include data/ar_specs.js@@*/
Object.assign(AR_SPECS, {"g4-1":{"grade":"الرابع الابتدائي","subj":"لغتي الجميلة","est":1,"comps":{"read":{"mk":10,"lessons":[{"n":"فهم المقروء","k":["الإجابة عن أسئلة مباشرة واردة في النص","تحديد معاني الكلمات الواردة في النص من خلال الترادف والتضاد والسياق","تحديد الفكرة الرئيسة في النص","تحديد الشخصيات والأعداد والأماكن المصرح بها في النص","ترتيب الأحداث حسب ورودها في النص"],"a":["استنتاج معاني الكلمات غير المألوفة بقرينة السياق","استنتاج القيم والاتجاهات في النص","التمييز بين الأسباب والنتائج","الربط بين حدث أو شخصية أو زمان أو مكان","استنتاج الأفكار الرئيسة والفرعية في النص"],"r":["إبداء الرأي حول فكرة مطروحة في النص مع التعليل","اقتراح عنوان مناسب للنص","التفريق بين الحقيقة والرأي","تقييم دوافع الشخصيات وأفعالها"]}]},"style":{"mk":5,"lessons":[{"n":"أسلوب النفي","k":["تحديد الجملة المنفية","تحديد أدوات النفي"],"a":["تحويل الجملة المثبتة إلى جملة منفية"],"r":["التمييز بين الجملة المثبتة والمنفية"]},{"n":"أسلوب الاستفهام","k":["تحديد أسلوب الاستفهام وأدواته"],"a":["التمثيل لأسلوب الاستفهام في جملة مفيدة"],"r":["اختيار أداة الاستفهام المناسبة للمعنى"]},{"n":"أسلوب النداء والدعاء والنهي","k":["تحديد أسلوب النداء","تحديد أسلوب الدعاء","تحديد أسلوب النهي"],"a":["التمثيل لأسلوب النداء في جملة مفيدة"],"r":["التمييز بين أساليب النداء والدعاء والنهي في جمل معطاة"]}]},"spell":{"mk":10,"lessons":[{"n":"همزتا القطع والوصل","k":["تحديد همزة القطع وهمزة الوصل"],"a":["رسم كلمات تبدأ بهمزة قطع أو وصل رسماً صحيحاً"],"r":["تصويب الخطأ في رسم همزتي القطع والوصل"]},{"n":"الهمزة المتطرفة","k":["تحديد الهمزة المتطرفة","تحديد حركة الحرف الذي قبل الهمزة المتطرفة"],"a":["رسم الهمزة المتطرفة رسماً صحيحاً"],"r":["تعليل رسم الهمزة المتطرفة على صورتها"]},{"n":"التاء المربوطة والتاء المفتوحة","k":["تحديد التاء المربوطة والتاء المفتوحة"],"a":["رسم كلمات تنتهي بتاء مربوطة أو مفتوحة رسماً صحيحاً"],"r":["تصويب الخطأ في رسم التاء"]},{"n":"كلمات حُذفت الألف من وسطها","k":["تحديد كلمات حُذفت الألف من وسطها (هذا، هذه، لكن، أولئك...)"],"a":["كتابة كلمات حُذفت الألف من وسطها كتابة صحيحة"],"r":["تصويب الخطأ في كتابة كلمات حُذفت الألف من وسطها"]}]},"gram":{"mk":10,"lessons":[{"n":"أنواع الكلمة والجملة","k":["تحديد أنواع الكلمة (اسم، فعل، حرف)","تحديد نوع الجملة (اسمية، فعلية)"],"a":["تصنيف كلمات معطاة إلى اسم وفعل وحرف"],"r":["التمييز بين الجملة الاسمية والفعلية"]},{"n":"المبتدأ والخبر","k":["تحديد المبتدأ والخبر","تحديد علامة رفع المبتدأ والخبر"],"a":["ضبط المبتدأ والخبر ضبطاً صحيحاً","إكمال جملة اسمية بخبر مناسب"],"r":["تصويب الخطأ في ضبط المبتدأ والخبر"]},{"n":"الاسم المجرور بحرف الجر","k":["تحديد حروف الجر","تحديد الاسم المجرور"],"a":["إكمال الفراغ بحرف جر مناسب","ضبط الاسم المجرور ضبطاً صحيحاً"],"r":["إعراب الاسم المجرور"]},{"n":"أنواع الفعل","k":["تحديد الفعل الماضي والمضارع والأمر"],"a":["تحويل الفعل الماضي إلى مضارع أو أمر"],"r":["تصنيف أفعال معطاة حسب زمنها"]},{"n":"الفاعل والمفعول به","k":["تحديد الفاعل والمفعول به","تحديد علامة رفع الفاعل ونصب المفعول به"],"a":["ضبط الفاعل والمفعول به ضبطاً صحيحاً"],"r":["إعراب الفاعل والمفعول به","تصويب الخطأ في ضبط الفاعل والمفعول به"]}]},"hand":{"mk":5,"lessons":[{"n":"الحروف المرتكزة على السطر بخط النسخ","k":["تحديد الحروف التي ترتكز على السطر","تحديد خصائص خط النسخ"],"a":["كتابة كلمات بخط النسخ"],"r":["الحكم على صحة كتابة الحروف وفق قواعد خط النسخ"]}]}}},"g5-1":{"grade":"الخامس الابتدائي","subj":"لغتي الجميلة","est":0,"comps":{"read":{"mk":10,"lessons":[{"n":"فهم المقروء","k":["الإجابة عن أسئلة مباشرة واردة في النص","تحديد معاني الكلمات الواردة في النص من خلال الترادف والتضاد والسياق","تحديد الفكرة الرئيسة في النص","تحديد الشخصيات والأعداد والأماكن المصرح بها في النص","ترتيب الأحداث حسب ورودها في النص"],"a":["استنتاج معاني الكلمات غير المألوفة بقرينة السياق","استنتاج القيم والاتجاهات في النص","التمييز بين الأسباب والنتائج","الربط بين حدث أو شخصية أو زمان أو مكان","استنتاج الأفكار الرئيسة والفرعية في النص"],"r":["إبداء الرأي حول فكرة مطروحة في النص مع التعليل","اقتراح عنوان مناسب للنص","التفريق بين الحقيقة والرأي","تقييم دوافع الشخصيات وأفعالها"]}]},"cls":{"mk":7,"lessons":[{"n":"جمع المذكر السالم","k":["تحديد جمع المذكر السالم"],"a":["جمع الكلمات المفردة جمع مذكر سالم","تمييز جمع المذكر السالم عن غيره من الجموع","تمييز جمع المذكر السالم عن الأسماء المنتهية بواو ونون أو ياء ونون من أصل الكلمة","التمثيل لجمع المذكر السالم بجمل مفيدة"],"r":["تصويب الخطأ في استخدام جمع المذكر السالم."]},{"n":"الأفعال الخمسة","k":["تحديد الأفعال الخمسة وحالاتها"],"a":["التمثيل للأفعال الخمسة بجمل مفيدة","صياغة أفعال خمسة من الأفعال المضارعة"],"r":["تصويب الخطأ في استخدام الأفعال الخمسة"]},{"n":"أنواع الجموع","k":["تحديد جمع التكسير","تحديد جمع المذكر السالم","تحديد جمع المؤنث السالم","تحديد الجمع في عبارة معطاة.","تصنيف أنواع الجموع بحسب أنواعها."],"a":["التمثيل في جمل مفيدة لجمع المذكر السالم","التمثيل في جمل مفيدة لجمع المؤنث السالم","التمثيل في جمل مفيدة لجمع التكسير"],"r":["تصويب الخطأ في نوع الجمع في عبارة معطاة."]}]},"gram":{"mk":10,"lessons":[{"n":"رفع المبتدأ والخبر بالعلامات الفرعية","k":["تحديد علامات الإعراب الفرعية","اختيارالعلامة الفرعية المناسبة لرفع المبتدأ والخبر"],"a":["التمييز بين العلامات الإعرابية للمبتدأ والخبر بجميع أنواعه","تصنيف علامات رفع الأسماء إلى أصلية و فرعية","تحديد علامة رفع المبتدأ والخبر بالعلامات الفرعية","تحويل المبتدأ المفرد إلى مثنى أو جمع","التمثيل لمبتدأ وخبر مرفوع بعلامة فرعية"],"r":["تصويب الخطأ النحوي في الجملة المعطاة","إعراب المبتدأ والخبر بالعلامات الفرعية إعراباً تاماً"]},{"n":"رفع الفاعل بالعلامات الفرعية","k":["تحديد الفاعل في جمل معطاة.","تحديد علامات الإعراب الفرعية"],"a":["التمثيل للفاعل بعلامات (أصلية/ فرعية) في جمل مفيدة.","ضبط الفاعل ضبطًا صحيحًا في جمل معطاة.","تمييز العلامة الفرعية المناسبة لرفع المبتدأ والخبر"],"r":["تصويب الخطأ في ضبط الفاعل في جمل معطاة.","إعراب الفاعل بالعلامات الفرعيةرسماً صحيحاً."]}]},"style":{"mk":2,"lessons":[{"n":"النداء","k":["تحديد أسلوب النداء","تحديد أدوات النداء"],"a":["التمييز بين أسلوبي النداء :المفرد/ المعرف ب(أل )","التمثيل لأسلوب النداء بجمل مفيدة"],"r":["التعبير عن معنى معطى باستخدام نداء المعرف ب( أل)"]},{"n":"اسم التفضيل","k":["تحديد اسم التفضيل","تحديد أسلوب اسم التفضيل من نص الفهم القرائي"],"a":["التمثيل لاسم التفضيل بجمل مفيدة"],"r":["التعبير عن معنى معطى باستخدام أسلوب التفضيل"]}]},"spell":{"mk":8,"lessons":[{"n":"الهمزة المتوسطة على الألف","k":["تحديد الهمزة المتوسطة على الألف","تحديد أقوى الحركات في الكلمات","تحديد حركة الهمزة وحركة الحرف الذي قبلها"],"a":["رسم الهمزة المتوسطة على الألف رسماً صحيحاً","تحويل أفعال ماضية إلى مضارع تحوي همزة متوسطة على الألف"],"r":["التعليل لكتابة الهمزة المتوسطة على الألف في كلمات معطاة.","تصويب الخطأ في كتابة الهمزة المتوسطة على الألف."]},{"n":"الهمزة المتوسطة على واو","k":["تحديد الهمزة المتوسطة على الواو","تحديد مواضع كتابة الهمزة المتوسطة على واو"],"a":["رسم كلمات تحوي همزة متوسطة على واو رسماً صحيحاً."],"r":["التعليل لكتابة الهمزة المتوسطة على الألف في كلمات معطاة.","تصويب الخطأ في كتابة الهمزة المتوسطة على الواو."]}]},"hand":{"mk":3,"lessons":[{"n":"خط النسخ","k":["التعرف على قواعد كتابة خط النسخ"],"a":["رسم العبارة بخط النسخ رسماً صحيحاً حسب القواعد المدروسه","تمييز صحة الكتابة بخط النسخ"],"r":["تصويب الخطا الوارد في العبارة وفق النظام السطري","تصويب الخطا الوارد في العبارة وفق صورة الحرف"]}]}}},"g6-1":{"grade":"السادس الابتدائي","subj":"لغتي الجميلة","est":1,"comps":{"read":{"mk":13,"lessons":[{"n":"فهم المقروء","k":["الإجابة عن أسئلة مباشرة واردة في النص","تحديد معاني الكلمات الواردة في النص من خلال الترادف والتضاد والسياق","تحديد الفكرة الرئيسة في النص","تحديد الشخصيات والأعداد والأماكن المصرح بها في النص","ترتيب الأحداث حسب ورودها في النص"],"a":["استنتاج معاني الكلمات غير المألوفة بقرينة السياق","استنتاج القيم والاتجاهات في النص","التمييز بين الأسباب والنتائج","الربط بين حدث أو شخصية أو زمان أو مكان","استنتاج الأفكار الرئيسة والفرعية في النص"],"r":["إبداء الرأي حول فكرة مطروحة في النص مع التعليل","اقتراح عنوان مناسب للنص","التفريق بين الحقيقة والرأي","تقييم دوافع الشخصيات وأفعالها"]}]},"cls":{"mk":6,"lessons":[{"n":"اسم الفاعل واسم المفعول من الفعل الثلاثي","k":["تحديد اسم الفاعل واسم المفعول","تحديد وزن اسم الفاعل (فاعل) واسم المفعول (مفعول)"],"a":["صوغ اسم الفاعل واسم المفعول من فعل ثلاثي"],"r":["التمييز بين اسم الفاعل واسم المفعول في جمل معطاة"]},{"n":"اسم الآلة","k":["تحديد اسم الآلة وأوزانه (مِفعَل، مِفعال، مِفعَلة)"],"a":["صوغ اسم الآلة من فعل معطى"],"r":["تحديد وزن اسم الآلة في كلمات معطاة"]}]},"gram":{"mk":7,"lessons":[{"n":"الأفعال الناسخة (كان وأخواتها)","k":["تحديد الأفعال الناسخة ومعانيها","تحديد اسم الفعل الناسخ وخبره"],"a":["ضبط اسم الفعل الناسخ وخبره","إدخال فعل ناسخ على جملة اسمية وتغيير ما يلزم"],"r":["إعراب اسم الفعل الناسخ وخبره","تصويب الخطأ في ضبط خبر الفعل الناسخ"]},{"n":"الحروف الناسخة (إن وأخواتها)","k":["تحديد الحروف الناسخة ومعانيها","تحديد اسم الحرف الناسخ وخبره"],"a":["ضبط اسم الحرف الناسخ وخبره","إدخال حرف ناسخ على جملة اسمية وتغيير ما يلزم"],"r":["إعراب اسم الحرف الناسخ وخبره","تصويب الخطأ في ضبط اسم الحرف الناسخ"]}]},"style":{"mk":3,"lessons":[{"n":"أسلوب التحذير والإغراء","k":["تحديد أسلوب التحذير","تحديد أسلوب الإغراء"],"a":["التمثيل لأسلوبي التحذير والإغراء في جمل مفيدة"],"r":["التمييز بين التحذير والإغراء","تحويل جملة إلى أسلوب تحذير"]},{"n":"أسلوب المدح والذم (نعم وبئس)","k":["تحديد أسلوب المدح وأسلوب الذم"],"a":["التمثيل لأسلوبي المدح والذم في جمل مفيدة"],"r":["تحديد المخصوص بالمدح أو الذم"]},{"n":"أسلوب التعجب","k":["تحديد أسلوب التعجب (ما أفعله)"],"a":["صوغ التعجب من فعل معطى"],"r":["التمييز بين التعجب والاستفهام"]}]},"spell":{"mk":7,"lessons":[{"n":"همزتا الوصل والقطع وهمزتا (ابن، ابنة)","k":["تحديد همزتي الوصل والقطع","تحديد مواضع حذف همزة (ابن)"],"a":["كتابة (ابن) كتابة صحيحة في جمل معطاة"],"r":["تعليل حذف همزة (ابن) أو إثباتها"]},{"n":"الهمزة المتوسطة","k":["تحديد صورة الهمزة المتوسطة"],"a":["رسم الهمزة المتوسطة رسماً صحيحاً","وصل حروف كلمة فيها همزة متوسطة"],"r":["تعليل رسم الهمزة المتوسطة"]},{"n":"الهمزة المتطرفة","k":["تحديد الهمزة المتطرفة"],"a":["رسم الهمزة المتطرفة رسماً صحيحاً"],"r":["تصويب الخطأ في رسم الهمزة المتطرفة"]}]},"hand":{"mk":4,"lessons":[{"n":"كتابة عبارات بخط النسخ","k":["تحديد قواعد خط النسخ"],"a":["كتابة عبارات بخط النسخ"],"r":["الحكم على صحة كتابة الحروف وفق قواعد خط النسخ"]}]}}}});
/*@@include data/ar_pic.js@@*/
const AR_PIC_ALIAS = {"أسد":"lion","شمس":"sun","بحر":"ocean","جمل":"camel","قلم":"pencil","ممحاة":"eraser","دفتر":"notebook","تاج":"crown","فأر":"mouse","خروف":"sheep","غيمة":"cloud","سحابة":"cloud","مطر":"rain","غابة":"forest","بيت":"house","منزل":"house","فراشة":"butterfly","سلحفاة":"tortoise","تمساح":"crocodile","صخرة":"rock","نهر":"stream","طفل":"baby","أب":"father","أم":"woman","جد":"grandparents","جدة":"grandparents","لعبة":"toy","مظلة":"umbrella","سمكة":"fish","نبات":"plant","إشارة مرور":"traffic-light","خبز":"bread","حليب":"milk","لحم":"meat","مستشفى":"hospital","مكتبة":"library","حاسوب":"computer","هاتف":"phone","قطار":"train","قارب":"boat","حريق":"fire","نار":"fire","تلفاز":"television","نمر":"tiger","تمر":"dates","رطب":"dates","زيت":"olive-oil","إبريق":"teapot","طائرة":"airplane","هاتف محمول":"smartphone","جوال":"smartphone","قمر صناعي":"satellite","نسر":"eagle","جبل":"mountain","حديقة":"garden","رعد":"storm","مطار":"airport","حزام الأمان":"seat-belt","مجلة":"magazine","شارع":"street","لوحة":"painting","كرة":"football","جبن":"cheese","عصير":"orange-juice","عسل":"honey","صحراء":"desert","دراجة":"bicycle","يد":"hand","دقيق":"flour","يقرأ":"read-books","يكتب":"homework"};
// صورة كلمة عربية (لغتي): من مكتبة لغتي، أو من المكتبة العامة بالاسم المقابل — بلا تشكيل وبلا «ال»
const arPicKey = (w) => String(w || '').replace(/[ً-ْٰـ]/g, '').trim();
function arImg(w) {
  const k = arPicKey(w); const k2 = k.replace(/^ال/, '');
  for (const x of [k, k2]) { if (AR_PIC[x]) return AR_PIC[x]; const a = AR_PIC_ALIAS[x]; if (a && PIC_LIB[a]) return PIC_LIB[a]; }
  return '';
}
Object.assign(AR_SPECS, {"p1-1":{"grade":"الأول الابتدائي","subj":"لغتي","comps":{"read":{"mk":15,"lessons":[{"n":"القراءة","k":["تحديد الحروف المدروسة بحركاتها القصيرة والطويلة وبأشكالها المختلفة","ربط الكلمة بالكلمة المماثلة لها أو بالحرف المناسب","ربط الكلمة بالصورة المناسبة"],"a":["تكوين كلمات ذات معنى من الحروف المدروسة","رسم دائرة حول الحروف المعطاة","التمييز بين الأصوات القصيرة والأصوات الطويلة"],"r":["تحليل كلمات دُرست جميع حروفها إلى مقاطع وأصوات","تصنيف كلمات وفق الحرف الأول منها"]}]},"struct":{"mk":13,"lessons":[{"n":"الأساليب والتراكيب اللغوية","k":["تحديد اسمي الإشارة (هذا، هذه)","تحديد الضمائر (أنا، نحن، أنت، أنتِ، هو، هي)","تحديد الجملة الاسمية والجملة الفعلية"],"a":["استخدام اسمي الإشارة (هذا، هذه)","استخدام الضمائر","استخدام الجملة الاسمية والجملة الفعلية","استخدام أسلوب النفي بـ(لا)","استخدام أسلوب النهي بـ(لا)","ترتيب كلمات لتكوين جملة مفيدة"],"r":[]}]},"write":{"mk":12,"lessons":[{"n":"الكتابة","k":[],"a":["إكمال كتابة كلمات تنتهي بتاء مفتوحة أو مربوطة","استخراج الحرف المشترك بين عدة كلمات","ترتيب الحروف المدروسة لتكوين كلمة ذات معنى ثم كتابتها","كتابة الحروف المستهدفة بحركاتها القصيرة والطويلة (خط وإملاء اختباري)","كتابة كلمات مركبة من الحروف المدروسة (إملاء اختباري)"],"r":[]}]}}},"p2-1":{"grade":"الثاني الابتدائي","subj":"لغتي","comps":{"read":{"mk":13,"lessons":[{"n":"الفهم القرائي","k":["الإجابة عن أسئلة مباشرة من النص","تحديد معنى كلمة وضدها من النص","تحديد الشخصيات والأماكن في النص"],"a":["استخراج كلمات من النص تحوي ظواهر صوتية (المد، التنوين، الشدة، ال الشمسية والقمرية)","ترتيب أحداث النص"],"r":["استنتاج القيم من النص","اقتراح عنوان للنص"]}]},"struct":{"mk":13,"lessons":[{"n":"الأساليب والتراكيب اللغوية","k":["تحديد أسلوب النهي والاستفهام والدعاء والتأكيد","تحديد المفرد والمثنى والجمع"],"a":["استخدام الفعل المناسب للضمير","تصنيف الكلمات إلى مفرد ومثنى وجمع","ترتيب كلمات لتكوين جملة مفيدة"],"r":["التمييز بين الأساليب اللغوية في جمل معطاة"]}]},"write":{"mk":14,"lessons":[{"n":"الكتابة والإملاء والخط","k":["تحديد الكتابة الإملائية الصحيحة للكلمة"],"a":["تحليل الكلمات إلى مقاطع ثم تركيبها","كتابة عبارة بخط النسخ","كتابة ما يُملى (التاء المربوطة والمفتوحة، التنوين، ال الشمسية والقمرية)"],"r":[]}]}}},"p3-1":{"grade":"الثالث الابتدائي","subj":"لغتي","comps":{"read":{"mk":13,"lessons":[{"n":"الفهم والاستيعاب","k":["الإجابة عن أسئلة مباشرة من النص","تحديد معنى الكلمة وضدها","تحديد الشخصيات والأماكن"],"a":["استنتاج الفكرة الرئيسة","الربط بين الأحداث وأسبابها"],"r":["استنتاج القيم والسلوكات","الحكم على تصرفات الشخصيات"]}]},"struct":{"mk":13,"lessons":[{"n":"التراكيب اللغوية","k":["تحديد المفرد والمثنى والجمع والمذكر والمؤنث","تحديد أساليب التعجب والاستفهام والتفضيل","تحديد أدوات الاستفهام"],"a":["استخراج كلمات تحوي ظواهر (تاء مربوطة، مد، لام قمرية وشمسية، حرف مضعف)","تحويل الكلمة (مفرد/مثنى/جمع، الماضي إلى مضارع)","تصنيف كلمات حسب نوعها","إكمال جملة بكلمة مناسبة حسب المطلوب"],"r":["تصويب الخطأ في جملة","حذف مفردة من جملة دون تغير المعنى"]}]},"write":{"mk":5,"lessons":[{"n":"التعبير الكتابي","k":[],"a":["ترتيب كلمات لتكوين جملة مفيدة","إكمال جملة بكلمة مناسبة حسب المطلوب"],"r":[]}]},"dict":{"mk":6,"lessons":[{"n":"الإملاء","k":[],"a":["كتابة ما يُملى: التاء المربوطة والمفتوحة، الألف المقصورة والممدودة، التنوين، اللام الشمسية والقمرية"],"r":[]}]},"hand":{"mk":3,"lessons":[{"n":"الخط","k":[],"a":["كتابة عبارة بخط النسخ مع مراعاة قواعده"],"r":[]}]}}}});
const AR_COMP = { read: 'فهم المقروء', cls: 'الصنف اللغوي', gram: 'الوظيفة النحوية', style: 'الأسلوب اللغوي', spell: 'الرسم الإملائي', hand: 'الرسم الكتابي', struct: 'التراكيب اللغوية', write: 'الكتابة', dict: 'الإملاء' };
const AR_LANG = ['cls', 'gram', 'style', 'spell'];
const AR_LVN = { k: 'معرفة', a: 'تطبيق', r: 'استدلال' };
const AR_GRADES = [['p1', 'الأول الابتدائي'], ['p2', 'الثاني الابتدائي'], ['p3', 'الثالث الابتدائي'], ['g4', 'الرابع الابتدائي'], ['g5', 'الخامس الابتدائي'], ['g6', 'السادس الابتدائي'], ['m1', 'الأول المتوسط'], ['m2', 'الثاني المتوسط'], ['m3', 'الثالث المتوسط']];
// محاور الوحدات في كتاب الطالب (لموضوعات نصوص القراءة)
const AR_THEMES = {
  p2: ['أقاربي وصلة الرحم', 'أصدقائي وجيراني', 'وطني السعودية (مكة المكرمة والمدينة المنورة، العلم، اليوم الوطني)', 'محاصيل من بلادي (القمح، النخلة)'],
  p3: ['التعامل مع الآخرين وأخلاق المسلم', 'وسائل الاتصالات والسفر', 'ربوع بلادي (المدن والمصايف والمعالم)', 'العمل والتعاون'],
  g4: ['صحتي وبيئتي (الصحة والغذاء والنظافة)', 'حماية البيئة والتصحر والتلوث', 'رحلة وفوائدها ومشاهدات من الطبيعة'],
  g5: ['أخلاق وفضائل (الصدق والأمانة والوفاء)', 'الصداقة والتعاون وحسن الجوار', 'الرفق بالحيوان وفعل الخير'],
  g6: ['قدوات ومثل عليا من الصحابة والصحابيات', 'أعلام المسلمين وإسهاماتهم', 'قدوات معاصرة في خدمة الوطن'],
  m1: ['القيم الإسلامية (الصدقة، الأخوّة، الأفعال تسبق الأقوال)', 'الأعلام (من أعلام الأمة وعلمائها)', 'الوطن (منجزات الوطن ومعالمه وحبّه)'],
  m2: ['التقنيات الحديثة ووسائل الاتصال وآدابها', 'القيم والأخلاق (الصدق، الأمانة، آداب الضيافة)', 'أعلام سابقون من الصحابة والقادة'],
  m3: ['الحقوق والواجبات (حقوق ذوي الإعاقة، حقوق المرضى)', 'أعلام معاصرون من المملكة', 'الأمن والازدهار والعمل التطوعي'],
};
const AR_MODELS = { A: 'النموذج الأول', B: 'النموذج الثاني — حسب الأسئلة', T: 'النموذج الثاني', C: 'نموذج ٣ صفحات A3' };
const arPrimG = (g) => /^[gp]/.test(g || '');
const arModelOf = (p) => (perOf(p) && !arPrimG(p.agrade) ? 'A' : arPrimG(p.agrade) ? (p.model === 'B' ? 'T' : p.model === 'T' ? 'T' : 'A') : (p.model === 'T' ? 'B' : p.model || 'A'));
const AR_ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
const isArF = (f) => !!f && f.subj === 'ar';
const isAr = () => (EXAM ? isArF(EXAM) : prefs().subject === 'ar');
const aspecKey = (p) => `${p.agrade}-${p.term}`;
// الفتري: درجات المكوّنات تُقلَّص إلى ٢٠ بأكبر باقٍ (مع بقاء درجة واحدة على الأقل لكل مكوّن)
const AR_PER_CACHE = {};
const aspec0 = (p) => {
  const b = AR_SPECS[aspecKey(p)] || null; if (!b || !perOf(p)) return b;
  const PT = perTot(p); const k = aspecKey(p) + '|' + PT; if (AR_PER_CACHE[k]) return AR_PER_CACHE[k];
  const cs = Object.keys(b.comps); const tot = cs.reduce((a, c) => a + b.comps[c].mk, 0); const raw = cs.map((c) => (b.comps[c].mk * PT) / tot);
  const v = raw.map((x) => Math.max(1, Math.floor(x))); let rest = PT - v.reduce((a, x) => a + x, 0);
  const ord = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, c) => c[0] - a[0]); for (let n = 0; rest > 0; n++, rest--) v[ord[n % ord.length][1]]++;
  for (let g = 0; rest < 0 && g < 50; g++) { const i = v.indexOf(Math.max(...v)); v[i]--; rest++; }
  const comps = {}; cs.forEach((c, i) => { comps[c] = { ...b.comps[c], mk: v[i] }; });
  return (AR_PER_CACHE[k] = { ...b, comps });
};
// عدّادات لغتي: يعدّل المعلم درجات المكوّنات (درجة لكل فقرة) والمجموع ثابت؛ النماذج تبني أسئلتها من هذه الدرجات
const ACS = {}; const ACW = {}; // ACW: درجة الفقرة (½ أو ١ أو ٢) لكل مهارة
const acwCur = () => { const k = acKeyDom(); return (ACW[k] = ACW[k] || {}); };
const arWI = (total, w, mk) => (w === 0.5 ? Array.from({ length: total * 2 }, () => mk(0.5)) : w === 2 ? [...Array.from({ length: Math.floor(total / 2) }, () => mk(2)), ...(total % 2 ? [mk(1)] : [])] : Array.from({ length: total }, () => mk(1)));
const acKeyDom = () => `${$('agrade') ? $('agrade').value : ''}-${$('term') ? $('term').value : ''}-${document.querySelector('#ptype .on')?.dataset.v || 'f'}${perKUI().replace(/^\d/, '')}`;
const acOn = (p) => !!p && p.subject === 'ar' && !/^p/.test(p.agrade || '') && ['A', 'T'].includes(arModelOf(p));
const aspecOf = (p) => { const b = aspecOf0(p); const sk = p && p.alsk; if (!b || !sk || !Object.keys(sk).length) return b; const comps = {}; for (const c of Object.keys(b.comps)) { const off = sk[c] || []; const ls = b.comps[c].lessons || []; const keep = ls.filter((_, i) => !off.includes(i)); comps[c] = off.length && keep.length ? { ...b.comps[c], lessons: keep } : b.comps[c]; } return { ...b, comps }; };
const aspecOf0 = (p) => { const b = aspec0(p); if (!b || !p.acm || !acOn(p)) return b; const comps = {}; for (const c of Object.keys(b.comps)) comps[c] = { ...b.comps[c], mk: c in p.acm ? +p.acm[c] : b.comps[c].mk }; return { ...b, comps }; };
const acSum = (m) => Object.values(m).reduce((a, x) => a + (+x), 0);
const acCur = () => { const p = prefs(); const b = aspec0({ ...p, acm: null }); if (!b) return null; const k = acKeyDom(); if (!ACS[k]) ACS[k] = Object.fromEntries(Object.keys(b.comps).map((c) => [c, b.comps[c].mk])); return { m: ACS[k], base: b, tot: perTot(p) }; };
const arSubjName = (g) => (/^m/.test(g) ? 'لغتي الخالدة' : /^g/.test(g) ? 'لغتي الجميلة' : 'لغتي');
const ASECS = ['aread', 'alang', 'aext', 'areview'];
Object.assign(SEC_META, {
  aread: ['النص وفهم المقروء', 'نص جديد وأسئلته', 'fa-book-open'],
  alang: ['الأسئلة اللغوية', 'الصنف والوظيفة والأسلوب والإملاء', 'fa-spell-check'],
  aext: ['الإملاء والخط', 'نص الإملاء وعبارة خط الرقعة', 'fa-pen-nib'],
  areview: ['مراجعة الإجابات', 'التحقق من كل إجابة مرة ثانية', 'fa-magnifying-glass'],
});

// ----- اختيار الأهداف: كل فقرة من درس وهدف ومستوى (دوراناً على دروس المكوّن ومستوياته) -----
const AR_LVSEQ = ['a', 'k', 'a', 'r', 'k', 'a', 'a', 'r', 'k', 'a'];
// ===================== نظام التنويع (ذاكرة لكل حساب) =====================
// يحفظ في جدول exam_history (لكل معلم): آخر نصوص الأسئلة، وعدد مرات استعمال كل هدف وكل «زاوية» سؤال،
// فيُقدَّم الأقل استعمالاً ويُمنع تكرار الصياغة عند إعادة التوليد لنفس المادة والفصل.
const DIV_CACHE = {}; let DIV_K = '';
const divHash = (t) => { let h = 5381; t = String(t); for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const divEmpty = () => ({ stems: [], used: {}, ang: {}, titles: [] });
const divCur = () => (DIV_CACHE[DIV_K] = DIV_CACHE[DIV_K] || ((x) => (x ? { ...divEmpty(), ...x } : divEmpty()))(lsGet('enjaz_div_' + DIV_K)));
async function divLoad(key, seed) {
  DIV_K = key; if (DIV_CACHE[key]) return;
  let d = null;
  try {
    const r = await Promise.race([sb.from('exam_history').select('data').eq('hkey', key).maybeSingle(), new Promise((_, no) => setTimeout(() => no(new Error('t')), 3500))]);
    if (r && r.data && r.data.data) d = r.data.data;
  } catch (e) { /* بلا اتصال: نستعمل نسخة الجهاز */ }
  if (!d) d = lsGet('enjaz_div_' + key);
  d = { ...divEmpty(), ...(d || {}) };
  if (!d.stems.length && seed && seed.length) d.stems = seed.slice(0, 60);
  DIV_CACHE[key] = d;
}
const divStems = (n) => divCur().stems.slice(0, n);
async function divSave() {
  const key = DIV_K; const c = DIV_CACHE[key]; if (!c) return;
  lsSet('enjaz_div_' + key, c);
  try { const { data } = await sb.auth.getSession(); const uid = data && data.session && data.session.user && data.session.user.id; if (uid) await sb.from('exam_history').upsert({ user_id: uid, hkey: key, data: c, updated_at: new Date().toISOString() }); } catch (e) { /* يبقى محفوظًا على الجهاز */ }
}
function divRecord(items, textOf) {
  const c = divCur(); const fresh = [];
  items.forEach((x) => {
    const t = String(textOf(x) || '').replace(/\s+/g, ' ').trim().slice(0, 110); if (t) fresh.push(t);
    if (x.obj) { const k = divHash((x.ch || '') + '|' + x.obj); c.used[k] = (c.used[k] || 0) + 1; }
    if (x.angle) c.ang[x.angle] = (c.ang[x.angle] || 0) + 1;
  });
  c.stems = [...fresh, ...c.stems].slice(0, 150);
  const ks = Object.keys(c.used); if (ks.length > 450) ks.slice(0, ks.length - 450).forEach((k) => delete c.used[k]);
  divSave();
}
// ترتيب الأهداف: الأقل استعمالاً أولاً (بعد الخلط العشوائي، فالتعادل عشوائي)
const divSort = (list, ch) => { const u = divCur().used; return list.map((x, i) => [x, i]).sort((a, b) => ((u[divHash(ch + '|' + a[0].obj)] || 0) - (u[divHash(ch + '|' + b[0].obj)] || 0)) || a[1] - b[1]).map((x) => x[0]); };
const divUsedN = (ch, obj) => divCur().used[divHash(ch + '|' + obj)] || 0;
// زوايا الأسئلة: ما يبدأ بـ * لا يُستعمل في المستويين «سهل جدًا» و«سهل»
const DIV_ANG = {
  math: {
    mcq: ['سؤال مباشر عن الناتج أو القيمة', 'أي الخيارات يمثل العبارة المكتوبة بالكلمات', 'أكمل العبارة الرياضية بالخيار المناسب', 'أي العبارات الآتية صحيحة', 'ما الخيار الذي يحقق الشرط المعطى', '*مسألة قصيرة من واقع الحياة', '*اكتشاف الخطأ في حل مكتوب', '*يُعطى الناتج ويُطلب المعطى الأصلي', '*أي الخيارات الآتية لا يحقق الشرط (نفي)', '*تحديد الخطوة الأولى أو التالية في الحل', '*مقارنة بين قيمتين أو عبارتين', '*التحقق من معقولية الناتج'],
    tf: ['عبارة عن تعريف أو خاصية', 'عبارة عن ناتج عملية بأعداد محددة', 'عبارة عن مثال تطبيقي قصير', 'عبارة تقارن بين شيئين', '*عبارة فيها خطأ شائع في الإشارة أو الترتيب'],
    essay: ['حل مباشر بخطوات', 'أوجد القيمة ثم تحقق من الحل', '*مسألة لفظية تُترجم إلى معادلة', '*حل ثم تفسير النتيجة بجملة', '*بيانات من جدول أو قائمة'],
  },
  sc: {
    mcq: ['تعريف مصطلح', 'تمييز مثال من غير مثال', 'وظيفة أو دور', 'تحديد السبب أو النتيجة', 'موقف من الحياة اليومية', 'ربط مفهوم بمثال من البيئة', '*مقارنة بين مفهومين', '*أي العبارات الآتية غير صحيحة', '*تحليل نتيجة تجربة قصيرة', '*تطبيق المفهوم في موقف جديد'],
    tf: ['عبارة تعريفية', 'عبارة عن علاقة سبب ونتيجة', 'عبارة عن مثال أو تطبيق', '*عبارة غُيّر فيها مصطلح واحد'],
    essay: ['سياق من الحياة اليومية', 'سياق من بيئة المملكة', 'سياق من المختبر أو تجربة', '*موقف جديد يحتاج تفسيرًا'],
    term: ['مصطلح يُستنتج من وصفه', 'مصطلح يُستنتج من وظيفته', 'مصطلح يُستنتج من مثال عليه'],
  },
  ar: {
    mcq: ['جملة من الحياة المدرسية', 'جملة من البيت والأسرة', 'جملة عن الوطن والمجتمع', 'جملة عن الطبيعة والحيوان', 'جملة عن العلم والقراءة', 'جملة عن الصحة والرياضة', 'جملة عن الأخلاق والقيم', '*اختيار الجملة التي فيها الظاهرة', '*اختيار الخطأ'],
    tf: ['عبارة عن القاعدة', 'عبارة عن مثال محدد', 'عبارة من الحياة المدرسية', 'عبارة عن الوطن أو الطبيعة', '*عبارة فيها خطأ دقيق'],
    do: ['جملة من الحياة المدرسية', 'جملة من البيت والأسرة', 'جملة عن الوطن والمجتمع', 'جملة عن الطبيعة والحيوان', 'جملة عن العلم والقراءة'],
  },
};
function divAssign(items, subj, p, re) {
  const c = divCur(); const hard = !['veasy', 'easy'].includes(p.diff); const loc = {};
  items.forEach((it) => {
    const L = (DIV_ANG[subj] || {})[it.kind]; if (!L) return;
    let pool = L.filter((a) => hard || a[0] !== '*').map((a) => a.replace(/^\*/, ''));
    if (re && it.angle && pool.length > 1) pool = pool.filter((a) => a !== it.angle);
    const sc = (a) => (c.ang[a] || 0) + (loc[a] || 0) * 3 + Math.random() * 0.9;
    pool.sort((a, b) => sc(a) - sc(b)); it.angle = pool[0]; loc[pool[0]] = (loc[pool[0]] || 0) + 1;
  });
}
const DIV_SCENES = {
  math: ['مزرعة', 'مدرسة', 'سوق شعبي', 'ملعب كرة', 'رحلة بالسيارة', 'مكتبة', 'مطبخ البيت', 'حديقة عامة', 'مشروع تجاري صغير', 'معرض كتاب', 'رحلة إلى الطائف', 'متجر ألعاب', 'مسابقة مدرسية', 'نادي رياضي', 'مخبز', 'محطة وقود', 'حفل عائلي', 'رحلة بحرية في جدة'],
  sc: ['مختبر المدرسة', 'المطبخ', 'الصحراء', 'ساحل البحر الأحمر', 'الحديقة', 'الملعب', 'السيارة', 'المزرعة', 'المستشفى', 'رحلة برية', 'بيت الأسرة'],
  ar: ['المدرسة', 'البيت', 'الحديقة', 'السوق', 'الملعب', 'المكتبة', 'الرحلة', 'المزرعة', 'المسجد', 'المستشفى', 'العيد', 'الصيف'],
};
const divScenes = (subj, n) => pick(DIV_SCENES[subj] || [], n);
function divNums(p) {
  const prim = /^p/.test(p.mgrade || ''); const low = ['veasy', 'easy'].includes(p.diff);
  const max = prim ? (/^p[12]/.test(p.mgrade) ? 20 : 100) : low ? 30 : 99; const out = new Set();
  while (out.size < 12) out.add(2 + Math.floor(Math.random() * (max - 1)));
  return [...out].map(ARD);
}
function arPicker(spec) {
  const st = {};
  return (comp, kindOk) => {
    const c0 = spec.comps[comp]; if (!c0 || !c0.lessons.length) return { comp, lesson: AR_COMP[comp], obj: AR_COMP[comp], lv: 'a' };
    const fl = comp === 'read' ? c0.lessons.filter((l) => /فهم/.test(l.n)) : []; const c = fl.length ? { ...c0, lessons: fl } : c0;
    const s = st[comp] || (st[comp] = { i: 0, li: Math.floor(Math.random() * c.lessons.length), used: {} });
    for (let t = 0; t < 30; t++) {
      const lv = AR_LVSEQ[(s.i + t) % AR_LVSEQ.length]; const L = c.lessons[(s.li + s.i + t) % c.lessons.length];
      const objs = L[lv] || []; if (!objs.length || (kindOk && !kindOk(lv))) continue;
      const key = L.n + lv; const u = s.used[key] || 0; s.used[key] = u + 1; s.i++;
      const ord = divSort(objs.map((o, i) => ({ obj: o, i })), 'A' + comp + L.n); const o = ord[u % ord.length].obj;
      return { comp, lesson: L.n, obj: o, lv };
    }
    s.i++; const L = c.lessons[s.i % c.lessons.length]; const lv = ['a', 'k', 'r'].find((x) => (L[x] || []).length) || 'a';
    return { comp, lesson: L.n, obj: (L[lv] || [AR_COMP[comp]])[0], lv };
  };
}
// توزيع عدد على المكوّنات بنسبة درجاتها في جدول المواصفات (أكبر الباقي)
function arSplit(spec, comps, n) {
  const w = comps.map((c) => (spec.comps[c] ? spec.comps[c].mk : 0)); const tot = w.reduce((a, b) => a + b, 0) || 1;
  const raw = w.map((x) => (x * n) / tot); const fl = raw.map(Math.floor); let rem = n - fl.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rem > 0) { fl[i]++; rem--; } });
  return Object.fromEntries(comps.map((c, i) => [c, fl[i]]));
}
// ----- مخطط الاختبار حسب النموذج -----
// السؤال: { t: عنوان، skill، mk، parts:[{ kind, head, nopts, items:[spec] }] }
function arPlan(p) {
  if (/^p/.test(p.agrade)) return arPlanP(p);
  const spec = aspecOf(p); if (!spec) return null;
  const pick = arPicker(spec); const S = (comp, kind, mk = 1, nopts) => ({ ...pick(comp, kind === 'tf' || kind === 'mcq' ? null : (lv) => lv !== 'k'), kind, mk, nopts });
  const M = (c) => (spec.comps[c] ? spec.comps[c].mk : 0); const Q = [];
  const AW = (c) => { const v = +((p.acw || {})[c]); if ([0.5, 2].includes(v) && acOn(p)) return v; return perHalf(p) === 'm' && acOn(p) && (p.acw || {})[c] == null ? 0.5 : 1; };
  const readPart = (n, nopts) => ({ kind: 'read', head: 'اقرأ النص الآتي ثم أجب عن الأسئلة التي تليه:', nopts, items: arWI(n, acOn(p) ? AW('read') : 1, (mk) => S('read', 'mcq', mk, nopts)) });
  const model = arModelOf(p);
  const handParts = (mk) => (mk >= 3 ? [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: Array.from({ length: mk - 2 }, () => S('hand', 'tf')) }, { kind: 'hand', head: `اكتب العبارة الآتية بخط ${/^[gp]/.test(p.agrade) ? 'النسخ' : 'الرقعة'}:`, items: [S('hand', 'hand', 2)] }] : [{ kind: 'hand', head: `اكتب العبارة الآتية بخط ${/^[gp]/.test(p.agrade) ? 'النسخ' : 'الرقعة'}:`, items: [S('hand', 'hand', mk)] }]);
  const compParts = (c, nopts) => { const m = M(c); if (!m) return []; if (c === 'hand') return handParts(m); if (c === 'read') return [readPart(m, nopts)]; const nDo = c === 'style' ? (m >= 5 ? 1 : 0) : m >= 7 ? 2 : m >= 3 ? 1 : 0; const parts = [{ kind: 'mcq', head: 'اختر الإجابة الصحيحة:', nopts, items: arWI(m - nDo, AW(c), (mk) => S(c, 'mcq', mk, nopts)) }]; if (nDo) parts.push({ kind: 'do', head: 'أجب حسب المطلوب بين القوسين:', items: Array.from({ length: nDo }, () => S(c, 'do')) }); return parts; };
  if (model === 'T') { // ثلاثة أسئلة (نماذج الرابع–السادس)
    const groups = [['read', 'style'], ['spell', 'cls'], ['gram', 'hand']];
    groups.forEach((g) => { const parts = g.flatMap((c) => compParts(c, 3).map((pt, i) => ({ ...pt, head: i ? pt.head : `${AR_COMP[c]}: ${pt.head}` }))); const mk = g.reduce((a, c) => a + M(c), 0); if (mk) Q.push({ skill: g.filter((c) => M(c)).map((c) => AR_COMP[c]).join(' · '), mk, parts }); });
  } else if (model === 'C') { // نموذج ٣ صفحات A3: ٣٠ اختيار من متعدد (نص + لغة) ثم صح وخطأ ثم الرسم الكتابي
    const m = arSplit(spec, AR_LANG, 20); const its = []; AR_LANG.forEach((c) => { for (let i = 0; i < m[c]; i++) its.push(S(c, 'mcq', 1, 4)); });
    Q.push({ skill: 'اقرأ النص الآتي ثم اختر الإجابة الصحيحة لكل فقرة', mk: 30, parts: [readPart(10, 4), { kind: 'mcq', head: 'اختر الإجابة الصحيحة فيما يلي:', nopts: 4, items: its }] });
    const t = arSplit(spec, AR_LANG, 7); const tf = []; AR_LANG.forEach((c) => { for (let i = 0; i < t[c]; i++) tf.push(S(c, 'tf')); });
    Q.push({ skill: 'صح أم خطأ', mk: 7, parts: [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: tf }] });
    Q.push({ skill: 'الرسم الكتابي', mk: 3, parts: handParts(1).map((pt) => ({ ...pt, items: [{ ...pt.items[0], mk: 3 }] })) });
  } else if (model === 'B') {
    Q.push({ skill: 'فهم المقروء', mk: 10, parts: [readPart(10, 3)] });
    const m = arSplit(spec, AR_LANG, 12); const its = []; AR_LANG.forEach((c) => { for (let i = 0; i < m[c]; i++) its.push(S(c, 'mcq', 1, 3)); });
    Q.push({ skill: 'اختر الإجابة الصحيحة', mk: 12, parts: [{ kind: 'mcq', head: 'اختر الإجابة الصحيحة فيما يلي:', nopts: 3, items: its }] });
    const t = arSplit(spec, AR_LANG, 6); const tf = []; AR_LANG.forEach((c) => { for (let i = 0; i < t[c]; i++) tf.push(S(c, 'tf')); });
    Q.push({ skill: 'صح أم خطأ', mk: 6, parts: [{ kind: 'tf', head: 'ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة:', items: tf }] });
    const d = arSplit(spec, ['cls', 'gram', 'style'], 5); const dos = []; ['cls', 'gram', 'style'].forEach((c) => { for (let i = 0; i < d[c]; i++) dos.push(S(c, 'do')); });
    Q.push({ skill: 'أجب حسب المطلوب · الإملاء', mk: 10, parts: [{ kind: 'do', head: 'أجب حسب المطلوب بين القوسين:', items: dos }, { kind: 'dict', head: 'اكتب ما يُملى عليك:', items: [S('spell', 'dict', 5)] }] });
    Q.push({ skill: 'الرسم الكتابي', mk: 2, parts: handParts(2) });
  } else {
    const no = arPrimG(p.agrade) ? 3 : 4;
    ['read', ...AR_LANG, 'hand'].forEach((c) => { const parts = compParts(c, no); if (parts.length) Q.push({ skill: AR_COMP[c], mk: M(c), parts }); });
  }
  Q.forEach((q, qi) => { q.t = `السؤال ${AR_ORD[qi]}`; q.parts.forEach((pt) => pt.items.forEach((it) => { it.q = qi; })); });
  return Q;
}
const arItems = (f) => (f.ar ? f.ar.Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)) : []);
const arSpecOut = (it) => ({ kind: it.kind, comp: AR_COMP[it.comp], lesson: it.lesson, obj: it.obj, lv: it.lv, mk: it.mk, nopts: it.nopts || 0, angle: it.angle || '' });

// ----- التوليد -----
async function arCall(section, items, ctx, p) {
  const spec = aspecOf(p);
  const body = { section, grade: spec ? spec.grade : '', term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { simple: !!p.simple, names: pick(['محمد', 'خالد', 'فهد', 'سعد', 'عبدالله', 'فيصل', 'تركي', 'ناصر', 'سلمان', 'يوسف', 'نورة', 'سارة', 'هند', 'ريم', 'لمى'], 4), scenes: divScenes('ar', 4), diff: p.diff, ...(ctx || {}) } };
  return genInvoke(body);
}
const arT = (s) => String(s ?? '').replace(new RegExp('\u0645\u0648\u0642\u0639\\s*\u0645\u0646\u0647\u062c\u064a|\u0645\u0646\u0647\u062c\u064a\\.?\u0643\u0648\u0645|\u006d\u006e\u0068\u0061\u006a\u0069(\\.com)?', 'gi'), '').replace(/\s+/g, ' ').trim(); // لا أسماء مواقع في الورقة
const AR_HAND = ['الْعِلْمُ نُورٌ وَالْجَهْلُ ظَلَامٌ', 'مَنْ جَدَّ وَجَدَ وَمَنْ زَرَعَ حَصَدَ', 'الصِّدْقُ مَنْجَاةٌ وَالْكَذِبُ مَهْلَكَةٌ', 'الْوَقْتُ كَالسَّيْفِ إِنْ لَمْ تَقْطَعْهُ قَطَعَكَ', 'الْأَمَانَةُ أَسَاسُ الثِّقَةِ بَيْنَ النَّاسِ', 'بِالْعِلْمِ وَالْعَمَلِ تَرْتَقِي الْأُمَمُ', 'الْوَطَنُ غَالٍ وَحُبُّهُ فِي الْقَلْبِ', 'الصَّبْرُ مِفْتَاحُ الْفَرَجِ', 'خَيْرُ الْكَلَامِ مَا قَلَّ وَدَلَّ', 'الْعَمَلُ الصَّالِحُ يَرْفَعُ صَاحِبَهُ'];
function arNorm(raw, spec) {
  if (AR_AI_P.has(spec.kind)) return arNormP(raw, spec);
  const r = raw || {}; const base = { ...spec, warn: false, why: '' };
  if (spec.kind === 'mcq') {
    const n = spec.nopts || 4; let options = (Array.isArray(r.options) ? r.options : []).map(arT).filter(Boolean).slice(0, n);
    const ans0 = options.findIndex((o) => o === arT(r.answer)); const dup = new Set(options).size !== options.length;
    let ans = ans0; if (ans0 >= 0) { const c = options[ans0]; options = shuffle(options); ans = options.indexOf(c); }
    while (options.length < n) options.push('');
    return { ...base, stem: arT(r.q || r.stem), options, ans: Math.max(0, ans), warn: ans0 < 0 || dup || !r.q, why: ans0 < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : dup ? 'خياران متطابقان' : '' };
  }
  if (spec.kind === 'tf') { const a = r.answer === true || String(r.answer).toLowerCase() === 'true' || r.answer === 'صح'; return { ...base, s: arT(r.s), ans: a, fix: arT(r.fix), warn: !r.s }; }
  if (spec.kind === 'do') return { ...base, s: arT(r.s), ins: arT(r.ins || r.instruction).replace(/^\(|\)$/g, ''), answer: arT(r.answer), warn: !r.s || !r.ins };
  if (spec.kind === 'hand') { // عبارة تُنسخ بالخط فقط: لا سؤال ولا مطلوب ولا فراغ
    const got = arT(typeof raw === 'string' ? raw : (r.s || r.text || r.sentence || r.phrase || r.q || r.answer || ''));
    const n = got.split(/\s+/).filter(Boolean).length;
    const ok = got && n >= 3 && n <= 16 && !/[؟?:؛]|\.{2,}|…|_{2,}|(^|\s)(علامة|أعرب|أعربي|ما|ماذا|هات|اذكر|استخرج|صوّب|صوب|ضع|املأ|أكمل|اكتب|هي|هو)(\s|$)/.test(got);
    return { ...base, s: ok ? got : AR_HAND[Math.floor(Math.random() * AR_HAND.length)], warn: false };
  }
  if (spec.kind === 'dict') return { ...base, text: arT(r.text), warn: !r.text };
  return base;
}
const arBookOf = (p) => { const b = AR_BOOK[aspecKey(p)] || null; const off = ((p && p.alsk) || {}).book || []; if (!b || !off.length) return b; const k = b.filter((_, i) => !off.includes(i)); return k.length ? k : b; };
function arBookPick(p, avoidT) { const b = arBookOf(p); if (!b) return null; const av = (avoidT || []).map((x) => String(x || '')); const fresh = b.filter((l) => !av.some((a) => a.includes(l.n))); const pool = fresh.length ? fresh : b; return pool[Math.floor(Math.random() * pool.length)]; }
function arCurr(p) { const b = arBookOf(p); if (!b) return ''; const u = (k) => [...new Set(b.flatMap((l) => l[k]))].join('؛ '); return 'الظواهر اللغوية المدروسة: ' + u('ph') + '. الأساليب والتراكيب المدروسة: ' + u('st') + '.'; }
function arBookDict(p) { const b = arBookOf(p); if (!b) return null; const s = b.flatMap((l) => l.dict); if (!s.length) return null; const a = shuffle(s.slice()); return a.slice(0, 2).join(' '); }
async function arRun(ex, avoid, onProg) {
  const p = ex.meta; const Q = ex.ar.Q; const st = { aread: '', alang: '', aext: '', areview: '' }; onProg && onProg(st);
  divAssign(Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)), 'ar', p);
  const theme = shuffle(AR_THEMES[p.agrade] || ['قيم ومعارف عامة'])[0];
  const errors = [];
  const rd = Q.flatMap((q) => q.parts.filter((pt) => pt.kind === 'read'));
  const dep = (pt) => ['seq', 'qa'].includes(pt.kind) || (pt.kind === 'ext' && !pt.items[0].own);
  const lang = Q.flatMap((q) => q.parts.filter((pt) => ['mcq', 'tf', 'do', 'syl', 'arrw', 'fc', 'sty', 'cl', 'ext'].includes(pt.kind) && !dep(pt)));
  const ext = Q.flatMap((q) => q.parts.filter((pt) => ['dict', 'hand'].includes(pt.kind)));
  const deps = Q.flatMap((q) => q.parts.filter(dep));
  const fill = (pt, r) => { pt.items = pt.items.map((s, j) => arNorm((r.items || [])[j], s)); };
  const job = async (k, fn) => { try { await fn(); st[k] = 'ok'; } catch (e) { st[k] = 'err'; errors.push(e.message); } onProg && onProg(st); };
  await Promise.all([
    job('aread', async () => { const used = []; for (const pt of rd) {
      const bl = arBookPick(p, [...((avoid && avoid.read) || []), ...divCur().titles.slice(0, 20), ...used]);
      if (bl) { used.push(bl.n); pt.title = bl.n; pt.paras = bl.t.slice(); pt.book = true;
        const r = await arCall('arabic_read', pt.items.map(arSpecOut), { theme, nq: pt.items.length, nopts: pt.nopts, passage: [bl.n, ...bl.t].join('\n'), curr: arCurr(p) }, p);
        const d = r.data || {}; pt.items = pt.items.map((s, j) => arNorm((d.mcq || [])[j], s)); continue; }
      const r = await arCall('arabic_read', pt.items.map(arSpecOut), { theme, nq: pt.items.length, nopts: pt.nopts, avoid: [...((avoid && avoid.read) || []), ...divCur().titles.slice(0, 20)] }, p);
      const d = r.data || {}; pt.title = arT(d.title); pt.paras = (Array.isArray(d.paragraphs) ? d.paragraphs : String(d.text || '').split(/\n+/)).map(arT).filter(Boolean);
      pt.items = pt.items.map((s, j) => arNorm((d.mcq || [])[j], s));
    } }),
    job('alang', async () => { await Promise.all(lang.map(async (pt) => { for (let i = 0; i < pt.items.length; i += 10) { const part = pt.items.slice(i, i + 10); const r = await arCall('arabic', part.map(arPSpecOut), { curr: arCurr(p), avoid: [...((avoid && avoid[pt.kind]) || []), ...divStems(50)].slice(0, 90) }, p); part.forEach((s, j) => { pt.items[i + j] = arNorm((r.items || [])[j], s); }); } })); }),
    job('aext', async () => { await Promise.all(ext.map(async (pt) => { const r = await arCall('arabic', pt.items.map(arPSpecOut), { theme, curr: arCurr(p) }, p); fill(pt, r); pt.items.forEach((it) => { if (it.kind === 'dict') { const t = arBookDict(p); if (t) { it.text = t; it.warn = false; } } }); })); }),
  ]);
  if (deps.length) { const ps = rd[0] ? [rd[0].title, ...(rd[0].paras || [])].join('\n') : ''; await job('alang', async () => { await Promise.all(deps.map(async (pt) => { const r = await arCall('arabic', pt.items.map(arPSpecOut), { passage: ps, curr: arCurr(p) }, p); fill(pt, r); })); }); }
  // فقرات ناقصة: تُعاد فوراً
  for (let round = 0; round < 2; round++) {
    const miss = []; Q.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'read' || pt.items.some((x) => x.local) || dep(pt)) return; pt.items.forEach((it, j) => { if (it.warn) miss.push([pt, j]); }); }));
    if (!miss.length) break;
    try { const r = await arCall('arabic', miss.map(([pt, j]) => arPSpecOut(pt.items[j])), {}, p); miss.forEach(([pt, j], k) => { const n = arNorm((r.items || [])[k], pt.items[j]); if (!n.warn) pt.items[j] = n; }); } catch { break; }
  }
  st.areview = 'rev'; onProg && onProg(st);
  await arReview(ex, p);
  st.areview = 'ok'; onProg && onProg(st);
  return errors;
}
const arReviewLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد] ${it.stem} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${o}`).join(' ، ')} | الإجابة المعلَّمة: ${MLET[it.ans]}) ${it.options[it.ans]}`
  : it.kind === 'tf' ? `[صح أم خطأ] ${it.s} | الحكم المعلَّم: ${it.ans ? 'صح (true)' : 'خطأ (false)'}`
    : `[أجب حسب المطلوب] ${it.s} (${it.ins}) | الإجابة المعلَّمة: ${it.answer}`) + ` | المكوّن: ${AR_COMP[it.comp]} | الدرس: ${it.lesson}`;
async function arReview(ex, p) {
  const list = []; ex.ar.Q.forEach((q) => q.parts.forEach((pt) => { if (['mcq', 'tf', 'do'].includes(pt.kind)) pt.items.forEach((it, j) => list.push([pt, j])); }));
  const passage = ex.ar.Q.flatMap((q) => q.parts.filter((pt) => pt.kind === 'read'));
  passage.forEach((pt) => pt.items.forEach((it, j) => list.push([pt, j, pt])));
  const check = async (pairs) => {
    const out = [];
    for (let i = 0; i < pairs.length; i += 12) {
      const part = pairs.slice(i, i + 12);
      const ctxText = part.some((x) => x[2]) ? (passage[0] && [passage[0].title, ...(passage[0].paras || [])].join('\n')) : '';
      try { const r = await arCall('arabic_review', part.map(([pt, j]) => arSpecOut(pt.items[j])), { review: part.map(([pt, j]) => arReviewLine(pt.items[j])), passage: ctxText }, p); part.forEach((x, k) => out.push([x, (r.items || [])[k] || { ok: true }])); } catch { part.forEach((x) => out.push([x, { ok: true, skip: true }])); }
    }
    return out;
  };
  const apply = (res) => res.filter(([[pt, j], v]) => {
    if (v.ok) return false; const it = pt.items[j]; const fix = arT(v.fix);
    if (fix && it.kind === 'mcq') { const k = it.options.findIndex((o) => o === fix) >= 0 ? it.options.findIndex((o) => o === fix) : MLET.indexOf(fix.replace(/[)\s]/g, '')); if (k >= 0 && k < it.options.length) { it.ans = k; return false; } }
    if (fix && it.kind === 'tf' && /^(true|false|صح|خطأ)$/i.test(fix)) { it.ans = /true|صح/i.test(fix); return false; }
    if (fix && it.kind === 'do') { it.answer = fix; return false; }
    it.why = arT(v.why); return true;
  });
  // المراجِع الثاني، ثم حَكَم ثالث مستقل لما يرفضه: تُقبل الفقرة إن وافقها الحَكَم، وإن رفضاها معاً يُعتمد التصويب المتفق عليه
  const check2 = async (pairs) => {
    const r1 = await check(pairs); const rej = r1.filter(([, v]) => !v.ok); if (!rej.length) return r1;
    const m = new Map((await check(rej.map(([x]) => x))).map(([x, v]) => [x, v]));
    return r1.map(([x, v]) => { if (v.ok) return [x, v]; const w = m.get(x) || { ok: true }; if (w.ok) return [x, { ok: true }]; const f1 = arT(v.fix); const f2 = arT(w.fix); return [x, { ok: false, why: w.why || v.why, fix: f1 && f2 ? (f1 === f2 ? f1 : '') : f1 || f2 }]; });
  };
  let bad = apply(await check2(list));
  for (let round = 0; round < 3 && bad.length; round++) {
    const regen = bad.filter(([[pt]]) => pt.kind !== 'read');
    if (regen.length) {
      try {
        const r = await arCall('arabic', regen.map(([[pt, j]]) => arSpecOut(pt.items[j])), { avoid: regen.map(([[pt, j]]) => pt.items[j].stem || pt.items[j].s || '') }, p);
        regen.forEach(([[pt, j]], k) => { const n = arNorm((r.items || [])[k], pt.items[j]); if (!n.warn) pt.items[j] = n; });
      } catch { break; }
    }
    bad = apply(await check2(bad.map(([x]) => x)));
    if (!regen.length) break;
  }
  bad.forEach(([[pt, j]]) => { const it = pt.items[j]; it.warn = true; it.why = 'راجِع هذه الفقرة: ' + (it.why || 'لم تجتز المراجعة الثانية'); });
}
const arText = (it) => it.stem || it.s || it.q || it.text || it.word || '';
function arHistPush(f) { if (!isArF(f)) return; divRecord(arItems(f).filter((x) => x.kind !== 'hand'), arText); const t = f.ar.Q[0] && f.ar.Q[0].parts[0] && f.ar.Q[0].parts[0].title; if (t) { const c = divCur(); c.titles = [t, ...c.titles].slice(0, 20); divSave(); } }
function arSub(p) { const s = aspecOf(p); return `لغتي · ${s ? s.grade : ''} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${AR_MODELS[arModelOf(p)] || ''}`; }
function arNewExam(p, letter) { return { v: 1, subj: 'ar', meta: { ...p, tmpl: 'ar', form: letter }, ar: { Q: arPlan(p) }, mcq: [], tf: [], essay: [] }; }
const arAvoid = (forms) => ({ read: forms.map((F) => (F.ar && F.ar.Q[0] && F.ar.Q[0].parts[0].title) || '').filter(Boolean), mcq: forms.flatMap((F) => arItems(F).filter((x) => x.kind === 'mcq').map((x) => x.stem)).slice(0, 40), tf: forms.flatMap((F) => arItems(F).filter((x) => x.kind === 'tf').map((x) => x.s)).slice(0, 30), do: forms.flatMap((F) => arItems(F).filter((x) => x.kind === 'do').map((x) => x.s)).slice(0, 30) });
async function arGenerate() {
  const p = prefs();
  if (!aspecOf(p)) { toast('لا يتوفر جدول مواصفات لهذا الصف والفصل بعد'); return; }
  if (!acOk(p)) { const c = acCur(); toast('مجموع الدرجات ' + ARD(c ? acSum(c.m) : 0) + ' وليس ' + ARD(perTot(p)) + ': عدّل درجات المهارات أولاً.', 5000); return; }
  savePrefs();
  await divLoad('a:' + aspecKey(p));
  const ex = arNewExam(p, 'A');
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], arSub(p), ASECS);
  await arRun(ex, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await arGenerateForm(letters[i], true, i);
  FORMS.forEach(arHistPush);
  $('genBtn').disabled = false;
  gvFinish();
}
async function arGenerateForm(letter, auto, gi = 0) {
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter }; await divLoad('a:' + aspecKey(p)); const ex = arNewExam(p, letter);
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], arSub(p), ASECS); }
  await arRun(ex, arAvoid(others), (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { arHistPush(ex); gvFinish(); }
}
async function arRegen(section, idx) {
  // section = 'q{qi}p{pi}' ، idx = رقم الفقرة داخل الجزء (أو null للجزء كله)
  const m = /^q(\d+)p(\d+)$/.exec(section); if (!m) return;
  const pt = EXAM.ar.Q[+m[1]].parts[+m[2]]; const p = EXAM.meta;
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section); rgBusy(host);
  try {
    if (pt.items[0] && pt.items[0].local) { pt.items = pt.items.map((x) => ({ ...x, ...p1Local(x.kind, x.n) })); }
    else if (pt.kind === 'read') {
      const theme = shuffle(AR_THEMES[p.agrade] || ['قيم ومعارف عامة'])[0];
      if (idx == null) { const r = await arCall('arabic_read', pt.items.map(arSpecOut), { theme, nq: pt.items.length, nopts: pt.nopts, avoid: [pt.title] }, p); const d = r.data || {}; pt.title = arT(d.title); pt.paras = (d.paragraphs || []).map(arT).filter(Boolean); pt.items = pt.items.map((s, j) => arNorm((d.mcq || [])[j], s)); }
      else { const r = await arCall('arabic_read', [arSpecOut(pt.items[idx])], { theme, nq: 1, nopts: pt.nopts, passage: [pt.title, ...pt.paras].join('\n'), avoid: [pt.items[idx].stem] }, p); const d = r.data || {}; pt.items[idx] = arNorm((d.mcq || [])[0], pt.items[idx]); }
    } else {
      const which = idx == null ? pt.items.map((_, i) => i) : [idx];
      const rd0 = EXAM.ar.Q.flatMap((qq) => qq.parts.filter((x) => x.kind === 'read'))[0];
      const r = await arCall('arabic', which.map((i) => arPSpecOut(pt.items[i])), { avoid: which.map((i) => pt.items[i].stem || pt.items[i].s || ''), passage: rd0 ? [rd0.title, ...(rd0.paras || [])].join('\n') : '' }, p);
      which.forEach((i, j) => { pt.items[i] = arNorm((r.items || [])[j], pt.items[i]); });
    }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

// ----- التحرير -----
function arEditor() {
  const tg = (it) => `<span class="tag" title="${esc(it.obj)}"><b>${esc(AR_COMP[it.comp])}</b> · ${esc(it.lesson)} · ${AR_LVN[it.lv] || ''}${it.mk > 1 ? ` · ${ARD(it.mk)} درجات` : ''}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>`;
  const ar = (path, val, ph = '') => `<input type="text" dir="rtl" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  const opts = (path, it, uid) => `<div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="${uid}" data-ans="${path}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><span class="muted">${MLET[j]})</span><input type="text" dir="rtl" data-p="${path}.options.${j}" value="${esc(o)}"></label>`).join('')}</div>`;
  let h = ''; const nav = [];
  EXAM.ar.Q.forEach((q, qi) => q.parts.forEach((pt, pi) => {
    const sec = `q${qi}p${pi}`; const base = `ar.Q.${qi}.parts.${pi}`; let s = '';
    if (pt.kind === 'read') s += `<label class="f">عنوان النص${ar(base + '.title', pt.title)}</label><label class="f" style="margin-top:6px">النص (كل فقرة في سطر)<textarea dir="rtl" rows="7" data-apara="${base}">${esc((pt.paras || []).join('\n'))}</textarea></label>`;
    pt.items.forEach((it, i) => {
      const P = `${base}.items.${i}`; let b = '';
      if (it.kind === 'mcq') b = `${ar(P + '.stem', it.stem)}${opts(P, it, sec + 'm' + i)}`;
      else if (it.kind === 'tf') b = `${ar(P + '.s', it.s)}<div class="seg tfseg" data-atf="${P}"><button data-v="1"${it.ans ? ' class="on"' : ''}>✓ صح</button><button data-v="0"${!it.ans ? ' class="on"' : ''}>✗ خطأ</button></div>${it.ans ? '' : `<label class="f" style="margin-top:6px">التصويب (في نموذج الإجابة)${ar(P + '.fix', it.fix)}</label>`}`;
      else if (it.kind === 'do') b = `<label class="f">الجملة${ar(P + '.s', it.s)}</label><label class="f" style="margin-top:4px">المطلوب (بين القوسين)${ar(P + '.ins', it.ins)}</label><label class="f" style="margin-top:4px">الإجابة (نموذج الإجابة)${ar(P + '.answer', it.answer)}</label>`;
      else if (it.kind === 'hand') b = `<label class="f">العبارة${ar(P + '.s', it.s)}</label>`;
      else if (AR_AI_P.has(it.kind) || it.local) { if (i && pt.items.length > 1) return; b = `<div class="msheet" style="border:0;padding:4px">${arPartHTML(pt, true) || ''}</div>`; }
      else if (it.kind === 'dict') b = `<label class="f">نص الإملاء (يُقرأ على الطلاب ويظهر في نموذج الإجابة)<textarea dir="rtl" rows="3" data-p="${P}.text">${esc(it.text)}</textarea></label>`;
      s += `<div class="it${it.warn ? ' warn' : ''}" data-sec="${sec}" data-i="${i}"><div class="it-h">${tg(it)}${rbtn(sec, i)}</div>${b}</div>`;
    });
    const mk = pt.items.reduce((a, x) => a + x.mk, 0);
    h += secCard(sec, `${q.t} — ${q.skill}${q.parts.length > 1 ? ` (${'أبجدهوزحطيك'[pi]})` : ''}`, ARD(mk), s || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
    if (!pi) nav.push(`<button data-go="${sec}">${AR_ORD[qi]}</button>`);
  }));
  $('secNav').innerHTML = nav.join('') + '<button data-go="coverage">جدول المواصفات</button>';
  $('edBody').innerHTML = h;
  arCoverage();
}
document.addEventListener('input', (e) => { const el = e.target; if (!EXAM || !isArF(EXAM) || !el.dataset || !el.dataset.apara) return; setPath(el.dataset.apara + '.paras', el.value.split('\n').map(arT).filter(Boolean)); clearTimeout(document._sv); document._sv = setTimeout(saveDraft, 500); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-atf] button'); if (!b || !EXAM || !isArF(EXAM)) return;
  const path = b.closest('[data-atf]').dataset.atf; setPath(path + '.ans', b.dataset.v === '1'); saveDraft(); renderEditor();
});
function arCoverage() {
  const f = EXAM; const spec = aspecOf(f.meta); if (!spec) { $('coverage').innerHTML = ''; return; }
  const act = {}; arItems(f).forEach((it) => { act[it.comp] = (act[it.comp] || 0) + it.mk; const k = it.comp + it.lv; act[k] = (act[k] || 0) + it.mk; });
  const rows = Object.entries(spec.comps).map(([c, v]) => `<tr><td>${esc(AR_COMP[c])}</td><td>${ARD(v.mk)}</td><td><b>${ARD(act[c] || 0)}</b></td><td class="muted">${['k', 'a', 'r'].map((l) => ARD(act[c + l] || 0)).join(' · ')}</td></tr>`).join('');
  $('coverage').innerHTML = `<h3 style="margin:0 0 8px">جدول المواصفات</h3><div class="muted" style="font-size:12px;margin-bottom:8px">${esc(spec.grade)} · الفصل ${f.meta.term === '2' ? 'الثاني' : 'الأول'} · ${esc(AR_MODELS[arModelOf(f.meta)] || '')}</div>
    <table class="cov"><tr><th>المكوّن</th><th>المطلوب</th><th>المحقق</th><th>معرفة · تطبيق · استدلال</th></tr>${rows}<tr><th>المجموع</th><th>${ARD(perTot(f.meta))}</th><th>${ARD(arItems(f).reduce((a, x) => a + x.mk, 0))}</th><th></th></tr></table>
    ${arModelOf(f.meta) === 'B' ? '<div class="muted" style="font-size:12px;margin-top:6px">النموذج الثاني يتبع توزيع الأسئلة في القالب (١٠ + ١٢ + ٦ + ١٠ + ٢)، وتُوزَّع فقراته اللغوية على المكوّنات بنسبة درجاتها في جدول المواصفات.</div>' : ''}`;
}

// ----- الورقة -----
function arHeaderHTML(m, ka) {
  if (arModelOf(m) === 'C') return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverAny() ? coverHTML() : '';
  if (coverAny()) return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverHTML();
  const spec = aspecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const tm = perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : arPrimG(m.agrade) ? 'ساعتان ونصف' : 'ساعتان';
  const Q = (EXAM.ar && EXAM.ar.Q) || [];
  return `${ka ? '<div class="mkey">نموذج الإجابة</div>' : ''}<table class="mh"><tr>
  <td style="width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>${esc(mDir(m))}<br>${hasAr(m.school) ? esc(m.school) : 'مدرسة ..................'}</td>
  <td class="c" style="width:28%"><img src="${LOGO}" alt="" style="height:58px"></td>
  <td style="width:36%">المادة : ${esc(arSubjName(m.agrade))}<br>الصف : ${esc(spec.grade || '')}<br>الزمن : ${esc(tm)}<br>التاريخ : &nbsp;&nbsp; / &nbsp;&nbsp; / ${yr}هـ</td></tr>
  <tr><td colspan="3" class="c">${perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`}</td></tr></table>
    ${perOf(m) ? perStuHTML(m) : `<table class="mh mn"><tr><td style="width:14%">اسم الطالب :</td><td style="width:50%"></td><td style="width:14%">رقم الجلوس :</td><td></td></tr></table>
  <table class="mh ag"><tr><th style="width:6%">س</th><th>${arModelOf(m) === 'A' ? 'المهارة' : 'السؤال'}</th><th style="width:9%">الدرجة</th><th style="width:11%">الدرجة بالأرقام</th><th style="width:17%">الدرجة بالأحرف</th><th style="width:11%">المصحح</th><th style="width:11%">المراجع</th><th style="width:11%">المدقق</th></tr>
  ${Q.map((q, i) => `<tr><td class="c">${ARD(i + 1)}</td><td>${arModelOf(m) === 'A' ? esc(q.skill) : q.t}</td><td class="c">${ARD(q.mk)}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
  <tr><td colspan="2" class="c"><b>المجموع النهائي</b></td><td class="c"><b>${ARD(perTot(m))}</b></td><td></td><td></td><td></td><td></td><td></td></tr></table>`}`;
}
const arOptCell = (it, j, ka) => `<td class="o${ka && it.ans === j ? ' ok' : ''}"><b>${MLET[j]})</b> ${esc(it.options[j] || '')}</td>`;
function arMcqTable(items, n0, ka) {
  return items.map((it, i) => {
    const n = it.options.length; const long = it.options.some((o) => String(o).length > (n === 3 ? 26 : 20));
    const cells = it.options.map((_, j) => arOptCell(it, j, ka));
    const rows = long && n === 4 ? `<tr>${cells[0]}${cells[1]}</tr><tr>${cells[2]}${cells[3]}</tr>` : `<tr>${cells.join('')}</tr>`;
    const pic = it.pic && typeof SC_PIC !== 'undefined' && SC_PIC.img[it.pic] ? `<img class="qpic" src="${scImg(it)}" alt="">` : '';
    return `<table class="mq"><tr><td class="st" colspan="${long && n === 4 ? 2 : n}">${pic}${ARD(n0 + i + 1)}- ${esc(it.stem)}</td></tr>${rows}</table>`;
  }).join('');
}
function arBody(ka) {
  const m = EXAM.meta; let h = arHeaderHTML(m, ka); const C3 = arModelOf(m) === 'C';
  if (C3) h += '<div class="arc3">';
  EXAM.ar.Q.forEach((q, qi) => {
    if (C3 && qi === 1 && !ka) h += '<div class="keypage pgb"></div>';
    h += mQH(`${q.t} : ${q.skill}`, mDeg(q.mk)); let n0 = 0;
    q.parts.forEach((pt, pi) => {
      const L = q.parts.length > 1 && !C3 ? `${'أبجدهوزحطيك'[pi]}) ` : '';
      if (pt.kind === 'read') {
        h += `<div class="ahd">${L}${pt.head}</div><div class="apas">${pt.title ? `<div class="t">${esc(pt.title)}</div>` : ''}${(pt.paras || []).map((x) => `<p>${esc(x)}</p>`).join('')}</div>`;
        h += arMcqTable(pt.items, n0, ka); n0 += pt.items.length;
      } else if (pt.kind === 'mcq') { h += `<div class="ahd">${L}${pt.head}</div>${arMcqTable(pt.items, n0, ka)}`; n0 += pt.items.length; }
      else if (pt.kind === 'tf') h += `<div class="ahd">${L}${pt.head}</div><table class="mtf">${pt.items.map((t, i) => `<tr><td class="n">${ARD(i + 1)}-</td><td>${esc(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${esc(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? '✓' : '✗') : ''}</td></tr>`).join('')}</table>`;
      else if (pt.kind === 'do') h += `<div class="ahd">${L}${pt.head}</div>${pt.items.map((it, i) => `<div class="ado"><div>${ARD(i + 1)}- ${esc(it.s)} <b class="ains">( ${esc(it.ins)} )</b></div>${ka ? `<div class="mka">${esc(it.answer)}</div>` : '<div class="aln"></div>'}</div>`).join('')}`;
      else if (pt.kind === 'dict') h += `<div class="keep"><div class="ahd">${L}${pt.head}</div>${ka ? `<div class="mka adict">${esc(pt.items[0].text)}</div>` : '<div class="aln"></div>'.repeat(5)}</div>`;
      else if (pt.kind === 'hand') h += `<div class="keep"><div class="ahd">${L}${pt.head}</div><div class="ahand">${esc(pt.items[0].s)}</div>${'<div class="aln"></div>'.repeat(3)}</div>`;
      else { const x = arPartHTML(pt, ka); if (x != null) h += `<div class="keep"><div class="ahd">${L}${pt.head}</div>${x}</div>`; }
    });
  });
  h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
  if (C3) h += '</div>';
  if (ka) h += arReference();
  return h;
}
function arReference() {
  const rows = []; let n = 0;
  EXAM.ar.Q.forEach((q, qi) => q.parts.forEach((pt) => pt.items.forEach((it, i) => { n++; rows.push(`<tr><td class="c">س${ARD(qi + 1)} - ${ARD(i + 1)}</td><td>${esc(AR_COMP[it.comp])}</td><td>${esc(it.lesson)}</td><td class="c">${AR_LVN[it.lv] || ''}</td><td class="c">${ARD(it.mk)}</td><td>${esc(it.obj)}</td></tr>`); })));
  return `<div class="mref"><div class="mreft">المرجعية : جدول المواصفات ومصدر كل فقرة</div><table class="mrt"><tr><th>الفقرة</th><th>المكوّن</th><th>الدرس</th><th>المستوى</th><th>الدرجة</th><th>الهدف (من جدول المواصفات)</th></tr>${rows.join('')}</table></div>`;
}
// ===================== لغتي: الأول والثاني والثالث الابتدائي =====================
// الأول: أسئلة بالصور والحروف المدروسة (تولّدها الأداة من معجم كلمات الكتاب) + جمل يكتبها الذكاء الاصطناعي.
// الثاني والثالث: نص وأسئلة فهم + استخراج من النص + مقاطع + أساليب + تصنيف + ترتيب + خط وإملاء.
const P1_LETTERS = ['م', 'ب', 'ل', 'د', 'ن', 'ر', 'ص', 'ف', 'س', 'ق', 'ت', 'ح', 'أ', 'ط', 'ز', 'و', 'ج', 'ش'];
const AR_NONJOIN = new Set(['ا', 'أ', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و', 'ؤ', 'ة']);
// كلمات الصف الأول المصوّرة (كل حروفها مدروسة في الفصل الأول) — [المفتاح، مشكولة، الجنس]
const P1_LEX = [['مسجد', 'مَسْجِدٌ', 'm'], ['حمامة', 'حَمَامَةٌ', 'f'], ['شجرة', 'شَجَرَةٌ', 'f'], ['سلة', 'سَلَّةٌ', 'f'], ['صياد', 'صَيَّادٌ', 'm'], ['بالون', 'بَالُونٌ', 'm'], ['مسطرة', 'مِسْطَرَةٌ', 'f'], ['مبراة', 'مِبْرَاةٌ', 'f'], ['صندوق', 'صُنْدُوقٌ', 'm'], ['إطار', 'إِطَارٌ', 'm'], ['بطة', 'بَطَّةٌ', 'f'], ['تين', 'تِينٌ', 'm'], ['مدرسة', 'مَدْرَسَةٌ', 'f'], ['أرنب', 'أَرْنَبٌ', 'm'], ['ريشة', 'رِيشَةٌ', 'f'], ['دب', 'دُبٌّ', 'm'], ['جرس', 'جَرَسٌ', 'm'], ['حصان', 'حِصَانٌ', 'm'], ['توت', 'تُوتٌ', 'm'], ['زر', 'زِرٌّ', 'm'], ['بنت', 'بِنْتٌ', 'f'], ['أنف', 'أَنْفٌ', 'm'], ['شمس', 'شَمْسٌ', 'f'], ['بحر', 'بَحْرٌ', 'm'], ['جمل', 'جَمَلٌ', 'm'], ['تاج', 'تَاجٌ', 'm'], ['فأر', 'فَأْرٌ', 'm'], ['مطر', 'مَطَرٌ', 'm'], ['بيت', 'بَيْتٌ', 'm'], ['سلحفاة', 'سُلَحْفَاةٌ', 'f'], ['تمساح', 'تِمْسَاحٌ', 'm'], ['طفل', 'طِفْلٌ', 'm'], ['قلم', 'قَلَمٌ', 'm'], ['دفتر', 'دَفْتَرٌ', 'm'], ['قطار', 'قِطَارٌ', 'm'], ['موز', 'مَوْزٌ', 'm'], ['قارب', 'قَارِبٌ', 'm'], ['تمر', 'تَمْرٌ', 'm'], ['نمر', 'نِمْرٌ', 'm'], ['جبل', 'جَبَلٌ', 'm'], ['حديقة', 'حَدِيقَةٌ', 'f'], ['ولد', 'وَلَدٌ', 'm'], ['حليب', 'حَلِيبٌ', 'm'], ['لحم', 'لَحْمٌ', 'm']];
const arDia = /[ً-ْٰ]/;
// تقسيم كلمة مشكولة إلى حروف (كل حرف مع حركاته)
function arUnits(w) { const u = []; for (const ch of String(w || '')) { if (arDia.test(ch) && u.length) u[u.length - 1] += ch; else u.push(ch); } return u; }
const arBase = (u) => u.replace(/[ً-ْٰ]/g, '');
const P1_VOW = { fa: 'َ', da: 'ُ', ka: 'ِ' };
function p1Pick(n, filt) { return shuffle(P1_LEX.filter((x) => arImg(x[0]) && (!filt || filt(x)))).slice(0, n); }
function p1Letter(n, excl) { return shuffle(P1_LETTERS.filter((l) => !(excl || []).includes(l))).slice(0, n); }
// أشكال الحرف: أول الكلمة، وسطها، آخرها متصلاً، آخرها منفصلاً
function arForms(l) { const nj = AR_NONJOIN.has(l); return nj ? [l, 'ـ' + l, 'ـ' + l, l] : [l + 'ـ', 'ـ' + l + 'ـ', 'ـ' + l, l]; }
// ----- بناء الفقرات المحلية للصف الأول -----
function p1Local(kind, n) {
  if (kind === 'lshape') return { letters: p1Letter(n, ['أ', 'ة']) };
  if (kind === 'sl') return { letters: p1Letter(n, ['أ']) };
  if (kind === 'picm') return { words: p1Pick(n).map((x) => x[0]), perm: shuffle([...Array(n).keys()]) };
  if (kind === 'first') return { rows: p1Pick(n).map((x) => { const f = arBase(arUnits(x[1])[0]); const opts = shuffle([f, ...p1Letter(2, [f, 'أ'])]); return { w: x[0], v: x[1], opts, ans: opts.indexOf(f) }; }) };
  if (kind === 'miss') return { rows: p1Pick(n, (x) => arUnits(x[1]).length >= 3).map((x) => { const u = arUnits(x[1]); const ok = u.map((c, i) => i).filter((i) => i < u.length - 1 && !/[اوية]/.test(arBase(u[i])) && P1_LETTERS.includes(arBase(u[i]))); const i = ok.length ? shuffle(ok)[0] : 0; return { w: x[0], v: x[1], i, letter: arBase(u[i]) }; }) };
  if (kind === 'common') { const out = []; const used = new Set(); for (const l of shuffle(P1_LETTERS.filter((x) => x !== 'أ'))) { if (out.length >= n) break; const ws = shuffle(P1_LEX.filter((x) => arUnits(x[1]).some((u) => arBase(u) === l) && !used.has(x[0]))).slice(0, 3); if (ws.length < 3) continue; ws.forEach((x) => used.add(x[0])); out.push({ letter: l, words: ws.map((x) => x[1]) }); } return { rows: out }; }
  if (kind === 'arrl') return { rows: p1Pick(n, (x) => { const k = arUnits(x[1]).filter((u) => !/ٌ|ٍ|ً/.test(u) || true).length; return k >= 3 && k <= 5; }).map((x) => { const u = arUnits(x[1].replace(/[ًٌٍ]/g, '')).map(arBase); let sh = shuffle(u); for (let t = 0; t < 6 && sh.join('') === u.join(''); t++) sh = shuffle(u); return { w: x[0], v: x[1], letters: sh, answer: x[1].replace(/[ًٌٍ]/g, '') }; }) };
  if (kind === 'dem') {
    const rows = [];
    const objs = p1Pick(Math.max(2, n - 2), (x) => !['ولد', 'بنت', 'أسرة', 'طفل'].includes(x[0]));
    objs.forEach((x) => rows.push({ w: x[0], s: `...... ${x[1]}`, opts: ['هَذَا', 'هَذِهِ'], ans: x[2] === 'f' ? 1 : 0 }));
    if (n > rows.length) rows.push({ w: 'ولد', s: '...... يَلْعَبُ فِي الْحَدِيقَةِ', opts: ['هُوَ', 'هِيَ'], ans: 0 });
    if (n > rows.length) rows.push({ w: 'بنت', s: '...... تَرْسُمُ وَرْدَةً', opts: ['هُوَ', 'هِيَ'], ans: 1 });
    return { rows: shuffle(rows).slice(0, n) };
  }
  if (kind === 'p1dict') { const ls = p1Letter(5, ['أ']); const vv = ['fa', 'da', 'ka']; return { short: ls.map((l, i) => l + P1_VOW[vv[i % 3]]), long: p1Letter(5, ['أ', 'و']).map((l, i) => [l + 'َ' + 'ا', l + 'ُ' + 'و', l + 'ِ' + 'ي'][i % 3]), words: p1Pick(5).map((x) => x[1].replace(/[ًٌٍ]/g, '')) }; }
  return {};
}
// ----- مخطط الصفوف الأولية -----
function arPlanP(p) {
  const spec = aspecOf(p); if (!spec) return null;
  const pick = arPicker(spec); const g = p.agrade; const model = arModelOf(p);
  const T = (comp, kind, mk, extra) => ({ ...pick(comp, null), kind, mk, ...(extra || {}) });
  const L = (comp, kind, n, mk, head) => ({ kind, head, items: [{ ...T(comp, kind, mk), local: 1, n, ...p1Local(kind, n) }] });
  const A = (comp, kind, n, head, extra) => ({ kind, head, items: Array.from({ length: n }, () => T(comp, kind, 1, extra)) });
  const G = (comp, kind, mk, head, extra) => ({ kind, head, items: [T(comp, kind, mk, extra)] });
  const R = (n, nopts) => ({ kind: 'read', head: 'اقرأ النص الآتي ثم أجب عن الأسئلة التي تليه:', nopts, items: Array.from({ length: n }, () => ({ ...pick('read', null), kind: 'mcq', mk: 1, nopts })) });
  const Q = []; const q = (skill, parts) => Q.push({ skill, mk: parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0), parts });
  const STY1 = ['جُمْلَةٌ اسْمِيَّةٌ', 'جُمْلَةٌ فِعْلِيَّةٌ', 'أُسْلُوبُ نَفْيٍ', 'أُسْلُوبُ نَهْيٍ'];
  const STY2 = ['أُسْلُوبُ نَهْيٍ', 'أُسْلُوبُ اسْتِفْهَامٍ', 'أُسْلُوبُ دُعَاءٍ', 'أُسْلُوبُ تَأْكِيدٍ'];
  const EXT2 = ['الْمَدُّ بِالْأَلِفِ', 'التَّنْوِينُ بِالْكَسْرِ', 'الْمَدُّ بِالْيَاءِ', 'الشَّدَّةُ بِالْفَتْحِ', 'فِعْلٌ', 'ال الْقَمَرِيَّةُ'];
  const EXT2B = ['مَدٌّ بِالْأَلِفِ', 'تَنْوِينٌ بِالْفَتْحِ', 'مَدٌّ بِالْيَاءِ', 'كَلِمَةٌ مُشَدَّدَةٌ', 'فِعْلٌ', 'ال الْقَمَرِيَّةُ', 'هَاءٌ آخِرَ الْكَلِمَةِ', 'مَدٌّ بِالْوَاوِ', 'تَنْوِينُ كَسْرٍ', 'مَقْطَعٌ سَاكِنٌ'];
  const CL3 = ['تَاءٌ مَرْبُوطَةٌ', 'تَنْوِينُ فَتْحٍ', 'مَدٌّ بِالْوَاوِ', 'ال شَمْسِيَّةٌ', 'أَلِفٌ مَقْصُورَةٌ', 'تَاءٌ مَفْتُوحَةٌ'];
  if (g === 'p1') {
    if (model === 'T') {
      q('القراءة والكتابة', [L('read', 'first', 4, 2, 'أَضَعُ دَائِرَةً عَلَى الْحَرْفِ الْأَوَّلِ مِنَ الْكَلِمَةِ:'), L('read', 'picm', 4, 2, 'أَصِلُ بَيْنَ الصُّورَةِ وَالْكَلِمَةِ الْمُنَاسِبَةِ:'), L('read', 'sl', 4, 4, 'أَكْتُبُ الْحُرُوفَ بِأَصْوَاتِهَا الْقَصِيرَةِ وَالطَّوِيلَةِ:'), L('read', 'common', 2, 2, 'أُلَاحِظُ الْحَرْفَ الْمُشْتَرَكَ بَيْنَ الْكَلِمَاتِ وَأَكْتُبُهُ:'), L('write', 'miss', 4, 2, 'أَكْتُبُ الْحَرْفَ النَّاقِصَ فِي الْكَلِمَةِ:'), L('write', 'miss', 4, 2, 'أُلَاحِظُ الْكَلِمَةَ ثُمَّ أَخْتَارُ الْحَرْفَ الْمُنَاسِبَ وَأَكْتُبُهُ:'), L('write', 'arrl', 2, 2, 'أُرَتِّبُ الْحُرُوفَ لِأُكَوِّنَ كَلِمَةً:'), A('struct', 'arrw', 1, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:', { letters: P1_LETTERS }), A('read', 'syl', 3, 'أُحَلِّلُ الْكَلِمَاتِ إِلَى مَقَاطِعَ وَأَصْوَاتٍ:', { letters: P1_LETTERS })]);
      q('التراكيب والخط والإملاء', [L('struct', 'dem', 5, 5, 'أَكْتُبُ الضَّمِيرَ أَوِ اسْمَ الْإِشَارَةِ الْمُنَاسِبَ:'), G('write', 'hand', 5, 'أَنْسَخُ الْكَلِمَاتِ وَالْجُمْلَةَ بِخَطٍّ جَمِيلٍ:', { letters: P1_LETTERS }), L('write', 'p1dict', 5, 10, 'إِمْلَاءٌ اخْتِبَارِيٌّ:')]);
    } else {
      q('القراءة', [L('read', 'lshape', 2, 2, 'أَكْتُبُ الْحَرْفَ بِالرَّسْمِ الصَّحِيحِ وَبِأَشْكَالِهِ الْمُخْتَلِفَةِ:'), L('read', 'first', 4, 2, 'أَضَعُ دَائِرَةً عَلَى الْحَرْفِ الْأَوَّلِ مِنَ الْكَلِمَةِ:'), L('read', 'picm', 5, 2, 'أَصِلُ الْكَلِمَةَ بِالصُّورَةِ الْمُنَاسِبَةِ:'), L('read', 'sl', 2, 2, 'أَكْتُبُ الْحَرْفَ بِالصَّوْتِ الْقَصِيرِ أَوْ بِالصَّوْتِ الطَّوِيلِ:'), L('read', 'common', 2, 2, 'أَضَعُ دَائِرَةً حَوْلَ الْحَرْفِ الْمُشْتَرَكِ فِي كُلِّ كَلِمَةٍ:'), L('write', 'miss', 4, 2, 'أُكْمِلُ الْحَرْفَ النَّاقِصَ فِي الْكَلِمَاتِ:'), L('write', 'arrl', 2, 2, 'أُرَتِّبُ الْحُرُوفَ لِأُكَوِّنَ كَلِمَةً ثُمَّ أَكْتُبُهَا:'), A('struct', 'arrw', 2, 'أُعِيدُ تَرْتِيبَ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:', { letters: P1_LETTERS }), A('read', 'syl', 4, 'أُحَلِّلُ الْكَلِمَاتِ إِلَى مَقَاطِعَ ثُمَّ أَكْتُبُهَا:', { letters: P1_LETTERS })]);
      q('التراكيب والخط والإملاء', [L('struct', 'dem', 2, 2, 'أُكْمِلُ الْفَرَاغَ بِالْكَلِمَةِ الْمُنَاسِبَةِ:'), G('struct', 'sty', 3, 'أَصِلُ الْجُمَلَ بِمَا يُنَاسِبُهَا:', { cats: STY1.slice(0, 3), letters: P1_LETTERS }), G('write', 'hand', 5, 'أَرْسُمُ بِخَطٍّ جَمِيلٍ:', { letters: P1_LETTERS }), L('write', 'p1dict', 5, 10, 'إِمْلَاءٌ:')]);
    }
  } else if (g === 'p2') {
    if (model === 'T') {
      q('القراءة والفهم', [R(4, 3), G('read', 'ext', 5, 'أَسْتَخْرِجُ مِنَ النَّصِّ كَلِمَاتٍ تَحْتَوِي عَلَى مَا يَلِي:', { cats: EXT2B }), A('read', 'mcq', 2, 'أَخْتَارُ الْمَعْنَى أَوِ الضِّدَّ الصَّحِيحَ:', { nopts: 2 }), G('read', 'seq', 2, 'أُرَتِّبُ الْجُمَلَ التَّالِيَةَ بِوَضْعِ الرَّقْمِ أَمَامَهَا:')]);
      q('التراكيب اللغوية', [G('struct', 'sty', 4, 'أَصِلُ الْجُمَلَ التَّالِيَةَ بِمَا يُنَاسِبُهَا:', { cats: STY2 }), G('struct', 'cl', 6, 'أُصَنِّفُ الْكَلِمَاتِ الْآتِيَةَ:', { cats: ['مُفْرَدٌ', 'مُثَنًّى', 'جَمْعٌ'] }), A('struct', 'fc', 3, 'أُكْمِلُ الْفَرَاغَ بِاخْتِيَارِ الْإِجَابَةِ الصَّحِيحَةِ:')]);
      q('الكتابة والخط والإملاء', [A('write', 'syl', 2, 'أُحَلِّلُ الْكَلِمَاتِ الْآتِيَةَ إِلَى مَقَاطِعَ ثُمَّ أَكْتُبُهَا:'), A('write', 'arrw', 3, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً ثُمَّ أَكْتُبُهَا:'), G('write', 'hand', 3, 'أَكْتُبُ بِخَطٍّ جَمِيلٍ مَعَ مُرَاعَاةِ قَوَاعِدِ خَطِّ النَّسْخِ:'), G('dict', 'dict', 6, 'أَكْتُبُ مَا يُمْلَى عَلَيَّ:')]);
    } else {
      q('القراءة والفهم', [R(7, 3), G('read', 'ext', 4, 'أَسْتَخْرِجُ مِنَ النَّصِّ كَلِمَاتٍ تَحْتَوِي عَلَى مَا يَلِي:', { cats: EXT2.slice(0, 4) }), G('read', 'seq', 2, 'أُرَتِّبُ الْجُمَلَ التَّالِيَةَ بِوَضْعِ الرَّقْمِ أَمَامَهَا:')]);
      q('التراكيب اللغوية', [A('struct', 'fc', 3, 'أُكْمِلُ الْفَرَاغَ بِاخْتِيَارِ الْإِجَابَةِ الصَّحِيحَةِ:'), G('struct', 'sty', 4, 'أَصِلُ الْجُمَلَ بِمَا يُنَاسِبُهَا:', { cats: STY2 }), G('struct', 'cl', 6, 'أُصَنِّفُ الْكَلِمَاتِ الْآتِيَةَ:', { cats: ['مُفْرَدٌ', 'مُثَنًّى', 'جَمْعٌ'] })]);
      q('الكتابة', [A('write', 'syl', 2, 'أُحَلِّلُ الْكَلِمَاتِ الْآتِيَةَ إِلَى مَقَاطِعَ ثُمَّ أَكْتُبُهَا:'), A('write', 'arrw', 3, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً ثُمَّ أَكْتُبُهَا:'), G('write', 'hand', 3, 'أَرْسُمُ بِخَطٍّ جَمِيلٍ:'), G('write', 'dict', 6, 'إِمْلَاءٌ:')]);
    }
  } else if (g === 'p3') {
    if (model === 'T') {
      q('الفهم والاستيعاب', [R(13, 3)]);
      q('التراكيب اللغوية', [G('write', 'ext', 6, 'أَسْتَخْرِجُ مِنَ الْفِقْرَةِ السَّابِقَةِ:', { cats: ['كَلِمَةٌ بِهَا تَاءٌ مَرْبُوطَةٌ', 'كَلِمَةٌ بِهَا مَدٌّ بِالْيَاءِ', 'كَلِمَةٌ بِهَا لَامٌ قَمَرِيَّةٌ', 'كَلِمَةٌ بِهَا مَدٌّ بِالْوَاوِ', 'كَلِمَةٌ بِهَا مَدٌّ بِالْأَلِفِ', 'كَلِمَةٌ بِهَا حَرْفٌ مُضَعَّفٌ'], own: 1 }), A('struct', 'mcq', 7, 'أَخْتَارُ الْإِجَابَةَ الصَّحِيحَةَ:', { nopts: 3 })]);
      q('التعبير الكتابي', [A('struct', 'arrw', 2, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:'), A('struct', 'do', 3, 'أُكْمِلُ كُلَّ جُمْلَةٍ بِكَلِمَةٍ مُنَاسِبَةٍ حَسَبَ الْمَطْلُوبِ:')]);
      q('الإملاء', [G('dict', 'dict', 6, 'أَكْتُبُ مَا يُمْلَى عَلَيَّ:')]);
      q('الخط', [G('hand', 'hand', 3, 'أَكْتُبُ مَا يَلِي بِخَطٍّ جَمِيلٍ مُرَاعِيًا قَوَاعِدَ الْخَطِّ:')]);
    } else {
      q('الفهم القرائي', [R(13, 4)]);
      q('التراكيب اللغوية', [A('struct', 'do', 2, 'أُجِيبُ حَسَبَ الْمَطْلُوبِ بَيْنَ الْقَوْسَيْنِ:'), G('write', 'cl', 6, 'أُصَنِّفُ الْكَلِمَاتِ التَّالِيَةَ حَسَبَ نَوْعِهَا فِي الْجَدْوَلِ:', { cats: CL3 }), A('struct', 'fc', 5, 'أَخْتَارُ الْإِجَابَةَ الصَّحِيحَةَ مِمَّا بَيْنَ الْقَوْسَيْنِ:')]);
      q('التعبير الكتابي', [A('struct', 'arrw', 2, 'أُرَتِّبُ الْكَلِمَاتِ لِأُكَوِّنَ جُمْلَةً مُفِيدَةً:'), A('struct', 'do', 3, 'أُكْمِلُ كُلَّ جُمْلَةٍ بِكَلِمَةٍ مُنَاسِبَةٍ حَسَبَ الْمَطْلُوبِ:')]);
      q('الإملاء والخط', [G('dict', 'dict', 6, 'أَكْتُبُ مَا يُمْلَى عَلَيَّ:'), G('hand', 'hand', 3, 'أَكْتُبُ الْعِبَارَةَ التَّالِيَةَ بِخَطٍّ جَمِيلٍ:')]);
    }
  }
  Q.forEach((qq, qi) => { qq.t = `السؤال ${AR_ORD[qi]}`; qq.parts.forEach((pt) => pt.items.forEach((it) => { it.q = qi; })); });
  return Q;
}
// ----- تطبيع فقرات الأنواع الجديدة -----
function arNormP(r, spec) {
  r = r || {}; const base = { ...spec, warn: false, why: '' };
  if (spec.kind === 'syl') { const syl = (Array.isArray(r.syl) ? r.syl : String(r.syl || '').split(/[-–،,\s]+/)).map(arT).filter(Boolean); return { ...base, word: arT(r.word), syl, warn: !r.word || syl.length < 2 }; }
  if (spec.kind === 'arrw') { const s = arT(r.s).replace(/[.!؟?]+$/, ''); const w = s.split(' ').filter(Boolean); let sh = shuffle(w); for (let t = 0; t < 6 && sh.join(' ') === w.join(' '); t++) sh = shuffle(w); return { ...base, answer: s + '.', words: sh, warn: w.length < 3 }; }
  if (spec.kind === 'fc') { const opts = (Array.isArray(r.options) ? r.options : []).map(arT).filter(Boolean).slice(0, 3); const ans = opts.indexOf(arT(r.answer)); return { ...base, stem: arT(r.q || r.stem), options: opts, ans: Math.max(0, ans), warn: ans < 0 || !/_{2,}|\.{4,}|…/.test(String(r.q || '')) }; }
  if (spec.kind === 'qa') return { ...base, qq: arT(r.q), answer: arT(r.answer), warn: !r.q };
  if (spec.kind === 'ext') { const ans = (Array.isArray(r.answers) ? r.answers : []).map(arT); return { ...base, s: arT(r.s), answers: spec.cats.map((_, i) => ans[i] || ''), warn: ans.filter(Boolean).length < spec.cats.length - 1 }; }
  if (spec.kind === 'seq') { const ss = (Array.isArray(r.sents) ? r.sents : []).map(arT).filter(Boolean).slice(0, Math.max(2, spec.mk)); let perm = shuffle([...ss.keys()]); for (let t = 0; t < 6 && perm.every((x, i) => x === i); t++) perm = shuffle([...ss.keys()]); return { ...base, sents: ss, perm, warn: ss.length < 2 }; }
  if (spec.kind === 'sty') { const rows = (Array.isArray(r.rows) ? r.rows : []).map((x) => ({ s: arT(x && x.s), style: arT(x && x.style) })).filter((x) => x.s).slice(0, spec.mk); return { ...base, rows, perm: shuffle([...spec.cats.keys()]), warn: rows.length < spec.mk }; }
  if (spec.kind === 'cl') { const words = (Array.isArray(r.words) ? r.words : []).map((x) => ({ w: arT(x && x.w), cat: arT(x && x.cat) })).filter((x) => x.w).slice(0, spec.mk); return { ...base, words: shuffle(words), warn: words.length < spec.mk }; }
  return null;
}
const AR_AI_P = new Set(['syl', 'arrw', 'fc', 'qa', 'ext', 'seq', 'sty', 'cl']);
const arPSpecOut = (it) => ({ ...arSpecOut(it), cats: it.cats || [], n: it.n || 0, letters: it.letters || [], own: it.own ? 1 : 0 });
// ----- عرض الأنواع الجديدة في الورقة -----
const arPImg = (w, h = 70) => { const src = arImg(w); return src ? `<img src="${src}" alt="" style="max-height:${h}px;max-width:100%">` : '<span class="apnoimg"></span>'; };
const arDots = '<span class="adt">..........</span>';
function arPartHTML(pt, ka) {
  const it = pt.items[0]; const K = (t) => `<span class="mka">${t}</span>`;
  switch (pt.kind) {
    case 'lshape': return `<table class="atb"><tr><th>الْحَرْفُ</th><th>فِي بِدَايَةِ الْكَلِمَةِ</th><th>فِي وَسَطِ الْكَلِمَةِ</th><th>فِي آخِرِ الْكَلِمَةِ (مُتَّصِلٌ)</th><th>فِي آخِرِ الْكَلِمَةِ (مُنْفَصِلٌ)</th></tr>${it.letters.map((l) => `<tr><td class="big">${l}</td>${arForms(l).map((f) => `<td>${ka ? K(f) : arDots}</td>`).join('')}</tr>`).join('')}</table>`;
    case 'sl': return `<table class="atb"><tr><th rowspan="2">الْحَرْفُ</th><th colspan="3">الصَّوْتُ الْقَصِيرُ</th><th colspan="3">الصَّوْتُ الطَّوِيلُ</th></tr><tr><th>َ</th><th>ُ</th><th>ِ</th><th>ا</th><th>و</th><th>ي</th></tr>${it.letters.map((l) => `<tr><td class="big">${l}</td>${[l + 'َ', l + 'ُ', l + 'ِ', l + 'َا', l + 'ُو', l + 'ِي'].map((f) => `<td class="big">${ka ? K(f) : arDots}</td>`).join('')}</tr>`).join('')}</table>`;
    case 'picm': return `<table class="atb pic"><tr>${it.words.map((w, i) => `<td>${arPImg(w)}<div class="n">${ARD(i + 1)}</div></td>`).join('')}</tr><tr>${it.perm.map((k) => `<td class="big">${esc((P1_LEX.find((x) => x[0] === it.words[k]) || [0, it.words[k]])[1])}<div>( ${ka ? K(ARD(k + 1)) : '&nbsp;&nbsp;&nbsp;'} )</div></td>`).join('')}</tr></table>`;
    case 'first': return `<table class="atb pic"><tr>${it.rows.map((r) => `<td>${arPImg(r.w, 60)}<div class="big">${esc(r.v)}</div><div class="opts3">${r.opts.map((o, j) => `<span class="${ka && j === r.ans ? 'circ' : ''}">${o}</span>`).join(' - ')}</div></td>`).join('')}</tr></table>`;
    case 'miss': { const box = shuffle(it.rows.map((r) => r.letter)).join(' - '); return `<div class="abox">${box}</div><table class="atb pic"><tr>${it.rows.map((r) => `<td>${arPImg(r.w, 60)}<div class="big">${arUnits(r.v).map((u, i) => (i === r.i ? (ka ? K(u) : '....') : u)).join('')}</div></td>`).join('')}</tr></table>`; }
    case 'common': return `<table class="atb">${it.rows.map((r) => `<tr>${r.words.map((w) => `<td class="big">${esc(w)}</td>`).join('')}<td class="big">${ka ? K(r.letter) : arDots}</td></tr>`).join('')}</table>`;
    case 'arrl': return `<table class="atb">${it.rows.map((r) => `<tr><td class="big">${r.letters.join(' - ')}</td><td class="big">${ka ? K(esc(r.answer)) : arDots + arDots}</td></tr>`).join('')}</table>`;
    case 'dem': return `<table class="atb pic"><tr>${it.rows.map((r) => `<td>${arPImg(r.w, 60)}<div class="abox sm">${r.opts.join(' - ')}</div><div class="big">${ka ? esc(r.s).replace('......', K(r.opts[r.ans])) : esc(r.s)}</div></td>`).join('')}</tr></table>`;
    case 'p1dict': return `<table class="atb"><tr><th>أَصْوَاتٌ قَصِيرَةٌ</th>${it.short.map((x) => `<td class="big">${ka ? K(x) : ''}</td>`).join('')}</tr><tr><th>أَصْوَاتٌ طَوِيلَةٌ</th>${it.long.map((x) => `<td class="big">${ka ? K(x) : ''}</td>`).join('')}</tr><tr><th>كَلِمَاتٌ</th>${it.words.map((x) => `<td class="big">${ka ? K(esc(x)) : ''}</td>`).join('')}</tr></table>${ka ? '<div class="muted" style="font-size:10pt">يُملي المعلم ما بالأحمر.</div>' : ''}`;
    case 'syl': return `<table class="atb"><tr><th>الْكَلِمَةُ</th><th colspan="4">التَّحْلِيلُ</th><th>التَّرْكِيبُ</th></tr>${pt.items.map((x) => `<tr><td class="big">${esc(x.word)}</td>${[0, 1, 2, 3].map((j) => `<td>${ka ? K(esc(x.syl[j] || '')) : (j < Math.max(2, x.syl.length) ? arDots : '')}</td>`).join('')}<td>${ka ? K(esc(x.word)) : arDots}</td></tr>`).join('')}</table>`;
    case 'arrw': return pt.items.map((x, i) => `<div class="ado"><div>${ARD(i + 1)}- <b>${x.words.map(esc).join(' - ')}</b></div>${ka ? `<div class="mka">${esc(x.answer)}</div>` : '<div class="aln"></div>'}</div>`).join('');
    case 'fc': return pt.items.map((x, i) => `<div class="ado">${ARD(i + 1)}- ${(ka ? esc(x.stem).replace(/_{2,}|\.{4,}|…+/, K(esc(x.options[x.ans] || ''))) : esc(x.stem).replace(/_{2,}|\.{4,}|…+/, '..................'))} &nbsp; <b>( ${x.options.map(esc).join(' - ')} )</b></div>`).join('');
    case 'qa': return pt.items.map((x, i) => `<div class="ado">${ARD(i + 1)}- ${esc(x.qq)}${ka ? `<div class="mka">${esc(x.answer)}</div>` : '<div class="aln"></div>'}</div>`).join('');
    case 'ext': return `${it.s ? `<div class="apas sm">${esc(it.s)}</div>` : ''}<table class="atb"><tr>${it.cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${it.answers.map((a) => `<td>${ka ? K(esc(a)) : arDots}</td>`).join('')}</tr></table>`;
    case 'seq': return `<table class="atb">${it.perm.map((k) => `<tr><td style="width:12%">${ka ? K(ARD(k + 1)) : ''}</td><td>${esc(it.sents[k])}</td></tr>`).join('')}</table>`;
    case 'sty': return `<table class="atb">${it.rows.map((r, i) => `<tr><td>${ARD(i + 1)}- ${esc(r.s)}</td><td style="width:14%">${ka ? K(ARD(it.cats.indexOf(r.style) + 1 || 0)) : ''}</td><td>${ARD(i + 1) && ''}${(() => { const c = it.cats[it.perm[i]]; return c ? `(${ARD(it.perm[i] + 1)}) ${c}` : ''; })()}</td></tr>`).join('')}</table>`;
    case 'cl': return `<div class="abox">${it.words.map((x) => esc(x.w)).join(' - ')}</div><table class="atb"><tr>${it.cats.map((c) => `<th>${c}</th>`).join('')}</tr><tr>${it.cats.map((c) => `<td>${ka ? K(it.words.filter((x) => x.cat === c).map((x) => esc(x.w)).join('، ')) : arDots + '<br>' + arDots}</td>`).join('')}</tr></table>`;
  }
  return null;
}
const AR_P_CSS = `
.msheet table.atb{margin:4px 0 8px}.msheet table.atb th{background:#eee;font-size:11pt;text-align:center}.msheet table.atb td{text-align:center;font-size:12.5pt;height:34px}
.msheet table.atb td.big,.msheet table.atb .big{font-size:16pt}
.msheet table.atb.pic td{vertical-align:bottom;padding:6px 4px}.msheet table.atb.pic img{display:block;margin:0 auto 4px}
.msheet .apnoimg{display:inline-block;width:60px;height:56px;border:1px dashed #999}
.msheet .abox{border:1.5px solid #000;border-radius:8px;display:table;margin:4px auto 6px;padding:3px 16px;font-size:14pt;font-weight:700}.msheet .abox.sm{font-size:12pt;padding:1px 10px;margin:2px auto}
.msheet .opts3{font-size:15pt;margin-top:2px}.msheet .opts3 .circ{border:2px solid #c00000;border-radius:50%;padding:0 6px}
.msheet .adt{color:#444}.msheet .apas.sm{font-size:12.5pt}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + AR_P_CSS + '</style>');
// ----- Word للأنواع الجديدة -----
function arPartDocx(D, pt, ka, h) {
  const { T, P, C, Tb, R, W } = h; const it = pt.items[0]; const CEN = D.AlignmentType.CENTER;
  const cell = (t, o = {}) => C(P([T(String(t ?? ''), { red: o.red, b: o.b, size: o.size || 26 })], { align: CEN, after: 0 }), { fill: o.fill });
  const img = (w, sz = 70) => { const src = arImg(w); return src ? C([docxImg(D, src, sz, sz), P('', { after: 0 })]) : cell(''); };
  const blank = (x) => (ka ? cell(x, { red: true }) : cell('..........'));
  const eq = (n) => Array(n).fill(Math.floor(W / n));
  switch (pt.kind) {
    case 'lshape': return [Tb(eq(5), [R(['الحرف', 'بداية الكلمة', 'وسط الكلمة', 'آخرها متصلاً', 'آخرها منفصلاً'].map((x) => cell(x, { b: true, fill: 'EEEEEE', size: 20 }))), ...it.letters.map((l) => R([cell(l, { b: true, size: 34 }), ...arForms(l).map((f) => blank(f))], { h: 520 }))])];
    case 'sl': return [Tb(eq(7), [R(['الحرف', 'فتحة', 'ضمة', 'كسرة', 'مد بالألف', 'مد بالواو', 'مد بالياء'].map((x) => cell(x, { b: true, fill: 'EEEEEE', size: 20 }))), ...it.letters.map((l) => R([cell(l, { b: true, size: 34 }), ...[l + 'َ', l + 'ُ', l + 'ِ', l + 'َا', l + 'ُو', l + 'ِي'].map((f) => blank(f))], { h: 520 }))])];
    case 'picm': return [Tb(eq(it.words.length), [R(it.words.map((w, i) => C([docxImg(D, arImg(w), 70, 70), P([T(ARD(i + 1), { b: true })], { align: CEN, after: 0 })]))), R(it.perm.map((k) => cell(((P1_LEX.find((x) => x[0] === it.words[k]) || [0, it.words[k]])[1]) + (ka ? `  (${ARD(k + 1)})` : '  (     )'), { red: ka, size: 28 })))])];
    case 'first': return [Tb(eq(it.rows.length), [R(it.rows.map((r) => C([docxImg(D, arImg(r.w), 60, 60), P([T(r.v, { b: true, size: 30 })], { align: CEN, after: 0 }), P(r.opts.map((o, j) => T((j ? ' - ' : '') + o, { red: ka && j === r.ans, b: true, size: 30 })), { align: CEN, after: 0 })])))])];
    case 'miss': return [P([T(shuffle(it.rows.map((r) => r.letter)).join(' - '), { b: true, size: 30 })], { align: CEN, after: 60 }), Tb(eq(it.rows.length), [R(it.rows.map((r) => C([docxImg(D, arImg(r.w), 60, 60), P(arUnits(r.v).map((u, i) => (i === r.i ? T(ka ? u : '....', { red: ka, b: true, size: 32 }) : T(u, { b: true, size: 32 }))), { align: CEN, after: 0 })])))])];
    case 'common': return [Tb(eq(4), it.rows.map((r) => R([...r.words.map((w) => cell(w, { size: 30 })), blank(r.letter)], { h: 480 })))];
    case 'arrl': return [Tb([W / 2, W / 2], it.rows.map((r) => R([cell(r.letters.join(' - '), { size: 30 }), blank(r.answer)], { h: 480 })))];
    case 'dem': return [Tb(eq(it.rows.length), [R(it.rows.map((r) => C([docxImg(D, arImg(r.w), 60, 60), P([T(r.opts.join(' - '), { b: true })], { align: CEN, after: 0 }), P([T(ka ? r.s.replace('......', r.opts[r.ans]) : r.s, { red: ka, size: 28 })], { align: CEN, after: 0 })])))])];
    case 'p1dict': return [Tb(eq(6), [['أصوات قصيرة', it.short], ['أصوات طويلة', it.long], ['كلمات', it.words]].map(([t, a]) => R([cell(t, { b: true, fill: 'EEEEEE', size: 20 }), ...a.map((x) => (ka ? cell(x, { red: true, size: 28 }) : cell('')))], { h: 560 })))];
    case 'syl': return [Tb(eq(6), [R(['الكلمة', 'التحليل', '', '', '', 'التركيب'].map((x) => cell(x, { b: true, fill: 'EEEEEE', size: 20 }))), ...pt.items.map((x) => R([cell(x.word, { b: true, size: 30 }), ...[0, 1, 2, 3].map((j) => (ka ? cell(x.syl[j] || '', { red: true }) : cell(j < Math.max(2, x.syl.length) ? '..........' : ''))), blank(x.word)], { h: 480 }))])];
    case 'arrw': return pt.items.flatMap((x, i) => [P([T(`${ARD(i + 1)}- ${x.words.join(' - ')}`, { b: true })], { keep: true, after: 40 }), ka ? P([T(x.answer, { red: true, b: true })], { after: 100 }) : P(''.padEnd(110, '.'), { after: 140 })]);
    case 'fc': return pt.items.map((x, i) => { const parts = String(x.stem || '').split(/_{2,}|\.{4,}|…+/); return P([T(`${ARD(i + 1)}- ${parts[0] || ''}`), T(ka ? (x.options[x.ans] || '') : '..................', { red: ka, b: ka }), T(parts.slice(1).join('') + '   '), T(`( ${x.options.join(' - ')} )`, { b: true })], { after: 80 }); });
    case 'qa': return pt.items.flatMap((x, i) => [P([T(`${ARD(i + 1)}- ${x.qq}`)], { keep: true, after: 40 }), ka ? P([T(x.answer, { red: true, b: true })], { after: 100 }) : P(''.padEnd(110, '.'), { after: 140 })]);
    case 'ext': return [...(it.s ? [P([T(it.s, { b: true })], { align: CEN, after: 60 })] : []), Tb(eq(it.cats.length), [R(it.cats.map((c) => cell(c, { b: true, fill: 'EEEEEE', size: 18 }))), R(it.answers.map((a) => blank(a)), { h: 500 })])];
    case 'seq': return [Tb([1200, W - 1200], it.perm.map((k) => R([ka ? cell(ARD(k + 1), { red: true }) : cell(''), C(P([T(it.sents[k])], { after: 0 }))], { h: 460 })))];
    case 'sty': return [Tb([W * 0.5, W * 0.14, W * 0.36].map(Math.floor), it.rows.map((r, i) => R([C(P([T(`${ARD(i + 1)}- ${r.s}`)], { after: 0 })), ka ? cell(ARD(it.cats.indexOf(r.style) + 1), { red: true }) : cell(''), cell(it.cats[it.perm[i]] ? `(${ARD(it.perm[i] + 1)}) ${it.cats[it.perm[i]]}` : '', { size: 22 })], { h: 460 })))];
    case 'cl': return [P([T(it.words.map((x) => x.w).join(' - '), { b: true })], { align: CEN, after: 60 }), Tb(eq(it.cats.length), [R(it.cats.map((c) => cell(c, { b: true, fill: 'EEEEEE', size: 20 }))), R(it.cats.map((c) => (ka ? cell(it.words.filter((x) => x.cat === c).map((x) => x.w).join('، '), { red: true }) : cell('..........'))), { h: 700 })])];
  }
  return null;
}

const AR_SHEET_CSS = `
.msheet table.ag{margin-top:8px}.msheet table.ag th,.msheet table.ag td{font-size:11pt;height:26px;text-align:right}.msheet table.ag th{background:#eee;text-align:center}
.msheet .ahd{font-weight:700;margin:8px 0 6px}
.msheet .arc3{font-size:12.5px}.msheet .arc3 .mqh{margin:8px 0 4px}.msheet .arc3 .ahd{margin:5px 0 4px}.msheet .arc3 .apas{line-height:1.7;padding:6px 10px;margin-bottom:6px}.msheet .arc3 table.mq td.st{padding:3px 8px}.msheet .arc3 table.mq td.o{padding:2px 8px}.msheet .arc3 .mtf td{padding-top:5px;padding-bottom:5px}
.msheet .apas{border:1.5px solid #000;padding:8px 12px;margin:0 0 8px;line-height:1.85;text-align:justify}.msheet .apas .t{text-align:center;font-weight:800;margin-bottom:4px}.msheet .apas p{margin:0 0 4px;text-indent:24px}
.msheet .ado{margin:6px 0 8px;break-inside:avoid}.msheet .ado .ains{font-weight:700}.msheet .aln{border-bottom:1.2px dotted #000;height:30px;margin:0 6px}
.msheet .ahand{text-align:center;font-size:20pt;font-weight:700;margin:6px 0 10px}
.msheet .adict{line-height:2;font-size:13pt;padding:6px 10px}
/* ضغط المسافات عند تحديد عدد الصفحات */
.cmpx{line-height:1.38 !important}.cmpx .aln{height:21px !important}.cmpx .ahd,.cmpx .mqh,.cmpx .pqh{margin-top:5px !important;margin-bottom:4px !important}
.cmpx table.mtf td,.cmpx table.ptf td{height:23px !important}.cmpx .pop{min-height:25px !important;padding:2px 4px !important}.cmpx .apas{line-height:1.5 !important;padding:4px 9px !important;margin-bottom:5px !important}
.cmpx table.atb td{height:25px !important}.cmpx .pq,.cmpx .ado{margin-bottom:3px !important;margin-top:3px !important}.cmpx .ahand{margin:3px 0 5px !important}.cmpx .pfl{margin:4px 6px 6px !important;line-height:1.7 !important}
.cmpx .pi{margin-top:0 !important;margin-bottom:0 !important}.cmpx .q{margin-top:6px !important}.cmpx .dots,.cmpx .xdl{height:20px !important}.cmpx table.xq td{padding-top:1px !important;padding-bottom:1px !important}
.msheet .mreft{text-align:center;font-weight:800;font-size:14pt;margin:4px 0 8px}
.msheet table.mrt{margin-top:6px}.msheet table.mrt th,.msheet table.mrt td{font-size:9.5pt;padding:3px 5px}.msheet table.mrt th{background:#eee}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + AR_SHEET_CSS + '</style>');

// ----- Word -----
function arDocx(D, ka) {
  const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const T = (t, o = {}) => new D.TextRun({ text: String(t ?? ''), font: 'Arial', size: o.size || 24, bold: o.b, color: o.red ? 'C00000' : undefined, rightToLeft: true });
  const P = (runs, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before || 0, after: o.after ?? 60 }, border: o.border, children: Array.isArray(runs) ? runs : [T(runs, o)] });
  const C = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || ALL, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 } });
  const Tb = (cols, rows) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows });
  const R = (cells, o = {}) => new D.TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined });
  const CEN = D.AlignmentType.CENTER; const m = EXAM.meta; const spec = aspecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const W = 10700;
  const k = []; const gap = (n = 100) => k.push(P('', { after: n }));
  if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 }));
  const lines = (arr) => arr.map((l) => P([T(l, { b: true })], { after: 20 }));
  k.push(Tb([3850, 3000, 3850], [
    R([C(lines(['المملكة العربية السعودية', 'وزارة التعليم', mDir(m), hasAr(m.school) ? m.school : 'مدرسة ..................'])), C([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 116, 62)] })]), C(lines([`المادة : ${arSubjName(m.agrade)}`, `الصف : ${spec.grade || ''}`, `الزمن : ${perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان'}`, `التاريخ :      /      / ${yr}هـ`]))]),
    R([C(P([T(perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`, { b: true })], { align: CEN, after: 0 }), { span: 3 })]),
  ]));
  gap(80);
  const B = (t, o = {}) => C(P([T(t, { b: true, size: 20 })], { align: CEN, after: 0 }), o); const E = () => C(P('', { after: 0 }));
  const Q = EXAM.ar.Q;
  if (perOf(m)) { k.push(Tb([1500, 5200, 1500, 1400], [R([B('اسم الطالب :'), E(), B('الدرجة'), B(`/ ${ARD(perTot(m))}`)], { h: 520 })])); } else {
  k.push(Tb([1500, 5400, 1500, 2300], [R([B('اسم الطالب :'), E(), B('رقم الجلوس :'), E()], { h: 420 })]));
  gap(80);
  k.push(Tb([600, 2900, 900, 1150, 1650, 1150, 1150, 1200], [R(['س', arModelOf(m) === 'A' ? 'المهارة' : 'السؤال', 'الدرجة', 'الدرجة بالأرقام', 'الدرجة بالأحرف', 'المصحح', 'المراجع', 'المدقق'].map((x) => B(x, { fill: 'EEEEEE' }))), ...Q.map((q, i) => R([B(ARD(i + 1)), C(P([T(arModelOf(m) === 'A' ? q.skill : q.t, { size: 20 })], { after: 0 })), B(ARD(q.mk)), E(), E(), E(), E(), E()], { h: 380 })), R([C(P([T('المجموع النهائي', { b: true, size: 20 })], { align: CEN, after: 0 }), { span: 2 }), B(ARD(perTot(m))), E(), E(), E(), E(), E()], { h: 380 })]));
  }
  if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); } else if (arModelOf(m) === 'C') { k.length = 0; if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 })); }
  const qhead = (t, mk) => { gap(160); k.push(Tb([8500, 1100, 1100], [R([C(P([T(t, { b: true })], { after: 0, keep: true }), { borders: NONE }), C(P('', { after: 0 })), C(P([T(mk, { b: true })], { align: CEN, after: 0 }))])])); gap(60); };
  const mcqs = (items, n0 = 0) => items.forEach((it, i) => {
    const n = it.options.length; const cw = Math.floor(W / n);
    k.push(Tb(Array(n).fill(cw), [R([C(P([T(`${ARD(n0 + i + 1)}- ${it.stem}`, { b: true })], { after: 0, keep: true }), { span: n })]), R(it.options.map((o, j) => C(P([T(`${MLET[j]}) `, { b: true }), T(o, { red: ka && it.ans === j, b: ka && it.ans === j })], { after: 0 }), { fill: ka && it.ans === j ? 'FDE8E8' : undefined })))]));
  });
  Q.forEach((q, qi) => {
    if (arModelOf(m) === 'C' && qi === 1 && !ka) k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    qhead(`${q.t} : ${q.skill}`, mDeg(q.mk)); let n0 = 0;
    q.parts.forEach((pt, pi) => {
      const L = q.parts.length > 1 && arModelOf(m) !== 'C' ? `${'أبجدهوزحطيك'[pi]}) ` : '';
      k.push(P([T(L + pt.head, { b: true })], { keep: true, after: 60 }));
      if (pt.kind === 'read') {
        const thick = { style: D.BorderStyle.SINGLE, size: 12, color: '000000' };
        k.push(Tb([W], [R([C([...(pt.title ? [P([T(pt.title, { b: true })], { align: CEN, after: 40 })] : []), ...(pt.paras || []).map((x) => new D.Paragraph({ bidirectional: true, alignment: D.AlignmentType.JUSTIFIED, spacing: { after: 60, line: 340 }, indent: { firstLine: 360 }, children: [T(x)] }))], { borders: { top: thick, bottom: thick, left: thick, right: thick } })])]));
        gap(60); mcqs(pt.items, n0); n0 += pt.items.length;
      } else if (pt.kind === 'mcq') { mcqs(pt.items, n0); n0 += pt.items.length; }
      else if (pt.kind === 'tf') k.push(Tb([700, 8600, 1400], pt.items.map((t, i) => R([B(`${ARD(i + 1)}-`), C(P([T(t.s), ...(ka && !t.ans && t.fix ? [T(`  ( الصواب: ${t.fix} )`, { red: true })] : [])], { after: 0 })), C(P([T(ka ? (t.ans ? '✓' : '✗') : '(        )', { red: ka, b: true })], { align: CEN, after: 0 }))], { h: 420 }))));
      else if (pt.kind === 'do') pt.items.forEach((it, i) => { k.push(P([T(`${ARD(i + 1)}- ${it.s}  `), T(`( ${it.ins} )`, { b: true })], { keep: true, after: 40 })); k.push(ka ? P([T(it.answer, { red: true, b: true })], { after: 100 }) : P(''.padEnd(120, '.'), { after: 140 })); });
      else if (pt.kind === 'dict') { if (ka) k.push(P([T(pt.items[0].text, { red: true, b: true })], { after: 100 })); else for (let i = 0; i < 5; i++) k.push(P(''.padEnd(120, '.'), { after: 200, keep: i < 4 })); }
      else if (pt.kind === 'hand') { k.push(P([T(pt.items[0].s, { b: true, size: 34 })], { align: CEN, after: 120, keep: true })); for (let i = 0; i < 3; i++) k.push(P(''.padEnd(120, '.'), { after: 200, keep: i < 2 })); }
      else { const x = arPartDocx(D, pt, ka, { T, P, C, Tb, R, W }); if (x) { k.push(...x); gap(60); } }
    });
  });
  { const tch = m.teacher && hasAr(m.teacher) ? m.teacher : '';
    k.push(new D.Paragraph({ alignment: CEN, bidirectional: true, children: [T('انتهت الأسئلة      مع تمنياتي لكم بالتوفيق والنجاح', { b: true }), ...(tch ? [new D.TextRun({ text: 'المعلم: ' + tch, bold: true, rightToLeft: true, break: 1, font: 'Arial', size: 24 })] : [])],
      frame: { type: 'alignment', width: 9000, height: tch ? 700 : 400, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } } })); }
  if (ka) {
    k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    k.push(P([T('المرجعية : جدول المواصفات ومصدر كل فقرة', { b: true, size: 28 })], { align: CEN, after: 100 }));
    const S = (t, o = {}) => C(P([T(String(t), { size: 18, b: o.b })], { align: o.al || CEN, after: 0 }), { fill: o.fill });
    const rows = [R(['الفقرة', 'المكوّن', 'الدرس', 'المستوى', 'الدرجة', 'الهدف'].map((x) => S(x, { b: true, fill: 'EEEEEE' })))];
    Q.forEach((q, qi) => q.parts.forEach((pt) => pt.items.forEach((it, i) => rows.push(R([S(`س${ARD(qi + 1)} - ${ARD(i + 1)}`), S(AR_COMP[it.comp]), S(it.lesson, { al: D.AlignmentType.RIGHT }), S(AR_LVN[it.lv] || ''), S(ARD(it.mk)), S(it.obj, { al: D.AlignmentType.RIGHT })])))));
    k.push(Tb([1000, 1500, 2600, 900, 700, 4000], rows));
  }
  return k;
}

// ===================== العلوم: اختبار وفق جدول المواصفات =====================
// كل فقرة مرتبطة بفصل ودرس وهدف ومستوى من جدول المواصفات، والأسئلة مبنية على ملخص الدرس ومفرداته من كتاب الطالب.
// ثلاثة قوالب: الابتدائي (٣ أسئلة)، المتوسط للتصحيح الآلي (٤ أسئلة)، ودليل الوزارة (٤ أسئلة × ١٠).
const isScF = (f) => !!f && f.subj === 'sc';
const isSc = () => (EXAM ? isScF(EXAM) : prefs().subject === 'sc');
const SGRADES = [['p3', 'الثالث الابتدائي'], ['g4', 'الرابع الابتدائي'], ['g5', 'الخامس الابتدائي'], ['g6', 'السادس الابتدائي'], ['m1', 'الأول المتوسط'], ['m2', 'الثاني المتوسط'], ['m3', 'الثالث المتوسط']];
const scKey = (p) => `${p.sgrade}-${p.term}`;
const scSpecOf = (p) => SC_SPECS[scKey(p)] || null;
const scPrimG = (g) => /^[gp]/.test(g || '');
const scTmplOf = (p) => (perOf(p) ? 'per' : scPrimG(p.sgrade) ? 'prim' : p.stmpl === 'guide' ? 'guide' : p.stmpl === 'ac' ? 'ac' : 'auto');
// صور العلوم: الأصلية داخل الملف + نمط مائي ثانٍ في pics-sc2.js (يُحمَّل بعد الصفحة)؛ يُثبَّت اختيار كل سؤال عند أول عرض
const scImg = (it) => { if (lnOn()) { const l = (window.SC_PIC_L || {})[it.pic]; if (l) return l; } const o = SC_PIC.img[it.pic]; const w = (window.SC_PIC2 || {})[it.pic]; if (!w) return o; if (it.pv == null) it.pv = Math.random() < 0.5 ? 'w' : 'o'; return it.pv === 'w' ? w : o; };
const SC_TMPL = { prim: 'القالب الابتدائي (٣ أسئلة)', auto: 'المتوسط — التصحيح الآلي (٤ أسئلة)', ac: 'نموذج التصحيح الآلي', guide: 'وفق دليل الوزارة (٤ × ١٠)', per: 'اختبار فتري (٢٠ درجة)' };
const SSECS = ['sobj', 'sess', 'sreview'];
Object.assign(SEC_META, {
  sobj: ['الأسئلة الموضوعية', 'اختيار · صح وخطأ · توصيل · مصطلحات', 'fa-list-check'],
  sess: ['الأسئلة المقالية والتطبيقية', 'فسّر · قارن · مسائل · صنّف · رتّب', 'fa-pen-to-square'],
  sreview: ['مراجعة الإجابات', 'حلّ كل فقرة مرة ثانية والتحقق منها', 'fa-magnifying-glass'],
});
const SC_FORMN = { explain: 'علّل', compare: 'قارن', calc: 'مسألة', define: 'عرّف', example: 'أمثلة', experiment: 'تجربة', analyze: 'حلّل', discuss: 'ناقش' };
// صيغتا «حلّل» و«ناقش»: تُرسَلان للموجّه في حقل «الزاوية المطلوبة» (يدعمه الموجّه الحالي) فلا يلزم تعديل الدالة
const SC_FORM_HINT = { analyze: '«حلّل»: موقف أو نتائج أو جدول قصير من الدرس، يُحلَّل بتحديد العناصر والعلاقة بينها ثم الاستنتاج', discuss: '«ناقش»: فكرة أو قضية علمية من الدرس بذكر وجهين أو سببين (فوائد ومخاطر أو سبب وأثر) مع تعليل' };
const SC_LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];

// ----- المخطط: الأسئلة وأجزاؤها حسب القالب -----
// كل جزء: { kind, head, items:[{ mk, form?, n?, pref:[مستويات مفضلة] }] }
// صور العلوم: رسوم «اكتب البيانات» وصور أسئلة الاختيار المرتبطة بكل درس (SC_PIC من science_pics/embed.py)
const scPicMap = (p) => (typeof SC_PIC !== 'undefined' && SC_PIC.map[scKey(p)]) || {};
const scLessonPics = (p, ch, li) => scPicMap(p)[`${ch}-${li}`] || { d: [], t: [] };
// الرسم المناسب: عدد أجزائه المرقَّمة لا يقل عن المطلوب (٥ في الاختبار الكامل و٤ في الفتري) حتى لا ينقص مجموع الدرجات
const scDiagMin = (p) => (perOf(p) ? 4 : 5);
const scDiagsOf = (p, ch, li) => scLessonPics(p, ch, li).d.filter((d) => SC_PIC.diag[d] && SC_PIC.diag[d].marks.length >= scDiagMin(p));
const scDiagChs = (p, chs) => (chs || []).map((c, ci) => (c.lessons.some((_, li) => scDiagsOf(p, c.n, li).length) ? ci : -1)).filter((ci) => ci >= 0);
function scLayout0(p, chs) {
  const t = scTmplOf(p); const prim = t === 'prim'; const SX10 = perTot(p) === 10; const FS = p.sfix || 'all'; const noM = FS === 'none' || FS === 't'; const noT = FS === 'none' || FS === 'm';
  const CM = isScCnt(p) ? { wmc: scWof(p).mc, wtf: scWof(p).tf, mc: +p.smc, tf: +p.stf2, es: ((SC_ES[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)] || {})[+p.ses] || []).map(([f, mk], i) => { const f2 = (scEtOf(p) || [])[i]; const ff = SC_PREF[f2] ? f2 : f; return { kind: 'essay', form: ff, mk, pref: SC_PREF[ff] }; }) } : null;
  const DIAG = p.sdiag !== false && scDiagChs(p, chs).length ? { kind: 'diag', head: 'اكتب البيانات المشار إليها بالأرقام على الرسم:', items: [{ kind: 'diag', mk: 5, n: 5, pref: ['م'] }] } : null;
  const R = (n, kind, mk, pref, extra = {}) => Array.from({ length: n }, () => ({ kind, mk, pref, ...extra }));
  const shade = t === 'auto' || t === 'ac' ? ' ثم ظلّل الإجابة في ورقة الإجابة' : '';
  const TF = { kind: 'tf', head: `ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة${shade}:` };
  const MCQ = { kind: 'mcq', head: `اختر الإجابة الصحيحة فيما يلي${shade}:` };
  const MT = { kind: 'match', head: 'اختر من العمود ( ب ) ما يناسبه من العمود ( أ ):' };
  const TERM = { kind: 'term', head: 'أكمل الفراغات الآتية بالمصطلح العلمي المناسب من الصندوق:' };
  const ES = { kind: 'essay', head: 'أجب عن الأسئلة الآتية:' };
  if (t === 'per' && scPrimG(p.sgrade)) return [ // الفتري الابتدائي: اختيار ٧ · صح وخطأ ٤ · توصيل ٤ · مصطلحات ٥ = ٢٠
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 3, items: R(CM ? CM.mc : SX10 ? 4 : 7, 'mcq', CM ? CM.wmc : 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(CM ? CM.tf : SX10 ? 2 : 4, 'tf', CM ? CM.wtf : 1, ['م', 'ت']) }] },
    ...(noM ? [] : [{ skill: 'التوصيل', parts: [{ ...MT, items: R(SX10 ? 2 : 4, 'match', 1, ['م', 'ت']) }] }]),
    ...(noT ? [] : [{ skill: 'المصطلحات', parts: [{ ...TERM, items: R(SX10 ? 2 : 5, 'term', 1, ['م', 'ت']) }] }]),
  ];
  if (t === 'per') { // الفتري: اختيار ٦ · صح وخطأ ٤ · رسم أو توصيل ٤ · مقالي ٦ = ٢٠
    const DG = DIAG ? { ...DIAG, items: [{ kind: 'diag', mk: SX10 ? 2 : 4, n: SX10 ? 2 : 4, pref: ['م'] }] } : null;
    return [
      { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(CM ? CM.mc : 6, 'mcq', CM ? CM.wmc : 1, ['م', 'ت', 'س']) }] },
      { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(CM ? CM.tf : 4, 'tf', CM ? CM.wtf : 1, ['م', 'ت']) }] },
      ...(FS === 'none' ? [] : [{ skill: DG ? 'الرسم العلمي' : 'التوصيل', parts: [DG || { ...MT, items: R(SX10 ? 2 : 4, 'match', 1, ['م', 'ت']) }] }]),
      { skill: 'أجب عن الأسئلة', parts: [{ ...ES, items: CM ? CM.es : [{ kind: 'essay', form: 'compare', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'explain', mk: 2, pref: ['س', 'ت'] }, { kind: 'essay', form: 'define', mk: 1, pref: ['م', 'ت'] }, { kind: 'essay', form: 'calc', mk: 1, pref: ['ت', 'س'] }] }] },
    ];
  }
  if (prim) return [
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 3, items: R(15, 'mcq', 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ · التوصيل', parts: [{ ...TF, items: R(10, 'tf', 1, ['م', 'ت']) }, { ...MT, items: R(5, 'match', 1, ['م', 'ت']) }] },
    { skill: 'المصطلحات · التصنيف', parts: [{ ...TERM, items: R(6, 'term', 1, ['م', 'ت']) }, { kind: 'classify', head: 'صنّف الكلمات الآتية في الجدول:', items: [{ kind: 'classify', mk: 4, n: 4, pref: ['ت', 'س'] }] }] },
  ];
  if (t === 'ac') return [ // نموذج التصحيح الآلي: اختيار ٢٠ · صح وخطأ ١٠ · مزاوجة ٦ · مقالي ٤
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(20, 'mcq', 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ', parts: [{ ...TF, head: 'ظلّل في ورقة الإجابة على الحرف ( ص ) أمام العبارة الصحيحة وعلى الحرف ( خ ) أمام العبارة الخاطئة فيما يلي:', items: R(10, 'tf', 1, ['م', 'ت']) }] },
    { skill: 'المزاوجة', parts: [{ ...MT, head: 'اختر من العمود ( ب ) ما يناسب العمود ( أ ) ثم ظلّل في ورقة الإجابة:', items: R(6, 'match', 1, ['م', 'ت']) }] },
    { skill: 'السؤال المقالي', parts: [{ ...ES, items: [{ kind: 'essay', form: 'example', mk: 2, pref: ['م', 'ت'] }, { kind: 'essay', form: 'explain', mk: 2, pref: ['ت', 'س'] }] }] },
  ];
  if (t === 'guide') {
    const q2 = p.stf ? [{ ...MT, items: R(5, 'match', 1, ['م', 'ت']) }, { ...TF, items: R(5, 'tf', 1, ['م', 'ت']) }] : [{ ...MT, items: R(5, 'match', 1, ['م', 'ت']) }, DIAG || { ...TERM, items: R(5, 'term', 1, ['م', 'ت']) }];
    return [
      { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(10, 'mcq', 1, ['م', 'ت', 'س']) }] },
      { skill: p.stf ? 'التوصيل · صح أم خطأ' : DIAG ? 'التوصيل · الرسم العلمي' : 'التوصيل · المصطلحات العلمية', parts: q2 },
      { skill: 'فسّر · قارن · عرّف', parts: [{ ...ES, items: [{ kind: 'essay', form: 'explain', mk: 2, pref: ['س', 'ت'] }, { kind: 'essay', form: 'compare', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'define', mk: 2, pref: ['م', 'ت'] }, { kind: 'essay', form: 'explain', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'example', mk: 2, pref: ['م', 'ت'] }] }] },
      { skill: 'التطبيق والاستدلال', parts: [{ ...ES, items: [{ kind: 'essay', form: 'calc', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'experiment', mk: 2, pref: ['س', 'ت'] }, { kind: 'essay', form: 'compare', mk: 2, pref: ['س', 'ت'] }] }, { kind: 'classify', head: 'صنّف ما يلي في الجدول:', items: [{ kind: 'classify', mk: 2, n: 4, pref: ['ت', 'م'] }] }, { kind: 'order', head: 'رتّب ما يلي ترتيبًا صحيحًا:', items: [{ kind: 'order', mk: 2, n: 4, pref: ['ت', 'س'] }] }] },
    ];
  }
  return [ // المتوسط — التصحيح الآلي
    { skill: 'اختر الإجابة الصحيحة', parts: [{ ...MCQ, nopts: 4, items: R(CM ? CM.mc : 15, 'mcq', CM ? CM.wmc : 1, ['م', 'ت', 'س']) }] },
    { skill: 'صح أم خطأ', parts: [{ ...TF, items: R(CM ? CM.tf : 10, 'tf', CM ? CM.wtf : 1, ['م', 'ت']) }] },
    { skill: DIAG ? 'التوصيل · الرسم العلمي' : 'التوصيل · المصطلحات العلمية', parts: [{ ...MT, items: R(5, 'match', 1, ['م', 'ت']) }, DIAG || { ...TERM, items: R(5, 'term', 1, ['م', 'ت']) }] },
    { skill: 'أجب عن الأسئلة', parts: [{ ...ES, items: CM ? CM.es : [{ kind: 'essay', form: 'compare', mk: 2, pref: ['ت', 'س'] }, { kind: 'essay', form: 'calc', mk: 1, pref: ['ت', 'س'] }, { kind: 'essay', form: 'explain', mk: 1, pref: ['س', 'ت'] }, { kind: 'essay', form: 'define', mk: 1, pref: ['م', 'ت'] }] }] },
  ];
}
function scLayout(p, chs) {
  let L = scLayout0(p, chs);
  if (p.snocmp || p.snoblank || p.snoess) {
    let Rc = 0; let Rb = 0; let Rm = 0; let Re = 0; const ess = []; let mcqPart = null; let tfPart = null; const sm = (a) => a.reduce((x, it) => x + it.mk, 0);
    L = L.map((q) => ({ ...q, skill: p.snoblank ? q.skill.replace(/\s*·\s*المصطلحات( العلمية)?|المصطلحات( العلمية)?\s*·\s*/g, '') : q.skill, parts: q.parts.map((pt) => {
      if (p.snoblank && pt.kind === 'term') { Rb += sm(pt.items); return null; }
      if (p.snocmp && pt.kind === 'match') { Rm += sm(pt.items); return null; }
      if (p.snoess && pt.kind === 'essay') { Re += sm(pt.items); return null; }
      if (p.snocmp && pt.kind === 'essay') { const keep = pt.items.filter((it) => it.form !== 'compare'); Rc += sm(pt.items) - sm(keep); return { ...pt, items: keep.map((it) => ({ ...it })) }; }
      return pt;
    }).filter((pt) => pt && pt.items.length) })).filter((q) => q.parts.length);
    L.forEach((q) => q.parts.forEach((pt) => { if (pt.kind === 'essay') pt.items.forEach((it) => ess.push(it)); if (pt.kind === 'mcq' && !mcqPart) mcqPart = pt; if (pt.kind === 'tf' && !tfPart) tfPart = pt; }));
    const addTo = (part, R) => { if (R <= 0 || !part) return false; const u = part.items[0] ? part.items[0].mk : 1; for (let k = 0; k < Math.ceil(R / u - 1e-9); k++) part.items.push({ ...part.items[0], mk: u }); return true; };
    if (Rc > 0) { if (ess.length) { let i = 0; while (Rc > 1e-9) { const d = Math.min(1, Rc); ess[i % ess.length].mk += d; Rc -= d; i++; } } else Rb += Rc; }
    if (Re > 0) { const tfR = tfPart ? Math.floor(Re / 2) : 0; if (tfR) addTo(tfPart, tfR); Rb += Re - (tfR || 0); }
    addTo(mcqPart, Rb + Rm);
  }
  return isScCnt(p) ? L.filter((q) => q.parts.some((pt) => pt.items.length)).map((q) => ({ ...q, parts: q.parts.filter((pt) => pt.items.length) })) : L; }
const SC_CALC_RE = /حساب|احسب|رياضي|قانون|الكثافة|الضغط|السرعة|التسارع|القوة|الشغل|القدرة|الطاقة الحركية|الزخم|الجهد|التيار|المقاومة/;
function scPlan(p, chs) {
  const L = scLayout(p, chs); const cells = mathCells(chs, perTot(p)).map((x) => ({ ...x })); const dch = scDiagChs(p, chs);
  // كل فقرة تأخذ خلية (فصل × مستوى) فيها درجات كافية، بالمستوى المفضل لنوعها، والفصل الأكثر رصيدًا (فتتوزع على الفصول)
  const slots = []; L.forEach((q, qi) => q.parts.forEach((pt, pi) => pt.items.forEach((s, ii) => slots.push({ s, qi, pi, ii }))));
  const order = [...slots].sort((a, b) => b.s.mk - a.s.mk);
  for (const sl of order) {
    const calcOk = (ci) => chs[ci].lessons.some((Lx) => SC_CALC_RE.test([...Lx.a, ...Lx.r, ...Lx.k].join(' ')));
    // الرسم: في فصل له رسم، والأكثر رصيدًا (مجموع مستوياته)
    const chV = (ci) => cells.filter((x) => x.ci === ci).reduce((a, x) => a + x.v, 0);
    const pickCell = (lvs, strict) => cells.filter((x) => lvs.includes(x.lv) && (!strict || x.v >= sl.s.mk) && (sl.s.form !== 'calc' || calcOk(x.ci)) && (sl.s.kind !== 'diag' || dch.includes(x.ci))).sort((a, b) => (sl.s.kind === 'diag' ? chV(b.ci) - chV(a.ci) : 0) || b.v - a.v || lvs.indexOf(a.lv) - lvs.indexOf(b.lv))[0];
    let c = null; for (const lv of sl.s.pref) { c = pickCell([lv], true); if (c) break; }
    if (!c && sl.s.kind === 'diag') c = pickCell(sl.s.pref, false) || pickCell(MLV, false);
    if (!c) c = pickCell(MLV, true) || pickCell(sl.s.pref, false) || pickCell(MLV, false);
    if (!c && sl.s.form === 'calc') { sl.s.form = 'explain'; c = cells.filter((x) => x.v >= sl.s.mk).sort((a, b) => b.v - a.v)[0] || cells.sort((a, b) => b.v - a.v)[0]; }
    c.v -= sl.s.mk; sl.ci = c.ci; sl.lv = c.lv;
  }
  // الأهداف: لكل فصل ومستوى قائمة بالتناوب على الدروس
  const queues = {};
  const objFor = (ci, lv, calc) => {
    for (const l2 of [lv, 'ت', 'م', 'س']) {
      const k = ci + l2; const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[l2];
      if (!queues[k] || !queues[k].length) { const ls = chs[ci].lessons.map((Lx, li) => divSort(shuffle(Lx[key].map((o) => ({ li, obj: o }))), chs[ci].n)); const out = []; let more = true; while (more) { more = false; for (const X of shuffle(ls)) { const x = X.shift(); if (x) { out.push(x); more = true; } } } queues[k] = out; }
      const q = queues[k]; if (!q.length) continue;
      const j = calc ? Math.max(0, q.findIndex((x) => SC_CALC_RE.test(x.obj + ' ' + chs[ci].lessons[x.li].name))) : 0;
      const x = q.splice(j, 1)[0]; q.push(x); return x;
    }
    return { li: 0, obj: chs[ci].title };
  };
  const Q = L.map((q, qi) => ({ t: `السؤال ${AR_ORD[qi]}`, skill: q.skill, parts: q.parts.map((pt) => ({ kind: pt.kind, head: pt.head, nopts: pt.nopts, items: [] })) }));
  slots.forEach((sl) => {
    const c = chs[sl.ci]; const o = objFor(sl.ci, sl.lv, sl.s.form === 'calc'); const Lx = c.lessons[o.li] || {};
    Q[sl.qi].parts[sl.pi].items[sl.ii] = { kind: sl.s.kind, form: sl.s.form || '', n: sl.s.n || 0, mk: sl.s.mk, ci: sl.ci, ch: c.n, chTitle: c.title, lesson: Lx.name || '', li: o.li, page: Lx.p || 0, ref: Lx.nt || '', lv: sl.lv, obj: o.obj, nopts: Q[sl.qi].parts[sl.pi].nopts || 0 };
  });
  Q.forEach((q) => { q.mk = q.parts.reduce((a, pt) => a + pt.items.reduce((b, x) => b + x.mk, 0), 0); });
  scPlacePics(Q, p, chs);
  return { Q, cells: cells.map((x) => ({ ch: chs[x.ci].n, lv: x.lv, req: x.req, act: x.act })) };
}
// الرسم: درس له رسم في الفصل المختار، ورسم منه، و٥ أجزاء عشوائية تُرقَّم بترتيبها (يسار ثم يمين)
function scDiagPick(it, p, chs, avoid) {
  const c = chs[it.ci] || chs.find((x) => x.n === it.ch); if (!c) return it;
  const ls = c.lessons.map((_, li) => li).filter((li) => scDiagsOf(p, c.n, li).length);
  const li = ls.includes(it.li) && Math.random() < 0.5 ? it.li : shuffle(ls)[0]; if (li == null) return it;
  const ds = scDiagsOf(p, c.n, li); const pic = shuffle(ds.filter((d) => d !== avoid))[0] || ds[0];
  const mk = SC_PIC.diag[pic].marks; const n = Math.min(it.n || 5, mk.length);
  const sel = shuffle(mk.map((_, i) => i)).slice(0, n).sort((a, b) => a - b);
  const L = c.lessons[li]; const obj = (L.k || []).find((o) => /أجزاء|تركيب|مكونات|أعضاء|عضو|يسمي|تسمية|يحدد|تحديد/.test(o)) || (L.k || [])[0] || L.name;
  return Object.assign(it, { li, lesson: L.name, page: L.p || 0, ref: L.nt || '', obj, pic, sel, names: sel.map((i) => mk[i].name), mk: n, gok: true, warn: false, why: '' });
}
// صور الاختيار من متعدد: فقرات (معرفة/تطبيق) لدروسها صور، بحد ٣ (٢ في قالب الدليل)، كل صورة مرة واحدة
function scPlacePics(Q, p, chs) {
  Q.forEach((q) => q.parts.forEach((pt) => pt.items.forEach((it) => { if (it.kind === 'diag') scDiagPick(it, p, chs); })));
  if (p.spic === false || typeof SC_PIC === 'undefined') return;
  const used = new Set(); const max = scTmplOf(p) === 'guide' ? 2 : 3; let k = 0;
  const mcq = shuffle(Q.flatMap((q) => q.parts.filter((pt) => pt.kind === 'mcq').flatMap((pt) => pt.items)).filter((it) => it.lv !== 'س'));
  for (const it of mcq) {
    if (k >= max) break;
    const t = shuffle(scLessonPics(p, it.ch, it.li).t.filter((x) => !used.has(x)))[0]; if (!t) continue;
    used.add(t); it.pic = t; it.picName = SC_PIC.names[t]; k++;
  }
}
const scItems = (f) => (f.sc ? f.sc.Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)) : []);
const scSpecOut = (it) => ({ kind: it.kind, form: it.form || '', n: it.n || 0, ch: it.ch, chTitle: it.chTitle, lesson: it.lesson, obj: it.obj, lv: it.lv, mk: it.mk, ref: it.ref || '', pic: it.picName || '', angle: (it.kind === 'essay' && SC_FORM_HINT[it.form]) || it.angle || '' });

// ----- التوليد -----
async function scCall(section, items, ctx, p) {
  const s = scSpecOf(p);
  const body = { section, grade: s ? s.grade : '', term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { simple: !!p.simple, names: pick(['محمد', 'خالد', 'فهد', 'سعد', 'عبدالله', 'فيصل', 'تركي', 'ناصر', 'نورة', 'سارة', 'هند', 'ريم'], 4), scenes: divScenes('sc', 3), diff: p.diff, ...(ctx || {}) } };
  return genInvoke(body);
}
// قانون من الذكاء الاصطناعي (حروف لاتينية) يُحسب هنا: لا يُقبل إلا أرقام ومتغيرات وعمليات
function scEvalFormula(f, vars) {
  const m = /^\s*([A-Za-z]\w*)\s*=\s*(.+)$/.exec(String(f || '')); if (!m) return NaN;
  let e = m[2]; const keys = Object.keys(vars || {}).sort((a, b) => b.length - a.length);
  for (const k of keys) { const v = +vars[k]; if (!Number.isFinite(v)) return NaN; e = e.replace(new RegExp(`\\b${k}\\b`, 'g'), `(${v})`); }
  e = e.replace(/\^/g, '**').replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[\d\s.+\-*/()]+$/.test(e)) return NaN;
  try { const r = Function(`"use strict";return (${e});`)(); return Number.isFinite(r) ? r : NaN; } catch { return NaN; }
}
const scNum = (x) => { const v = typeof x === 'number' ? x : parseFloat(String(x ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.')); return Number.isFinite(v) ? v : NaN; };
const scFmt = (v) => ARD(String(Math.round(v * 1000) / 1000)).replace('.', '٫');
function scNorm(raw, spec) {
  const r = raw || {}; const base = { ...spec, warn: false, why: '', gok: false };
  if (spec.kind === 'mcq') {
    const n = spec.nopts || 4; let options = (Array.isArray(r.options) ? r.options : []).map(arT).filter(Boolean).slice(0, n);
    const ans0 = options.findIndex((o) => o === arT(r.answer)); const dup = new Set(options).size !== options.length;
    let ans = ans0; if (ans0 >= 0) { const c = options[ans0]; options = shuffle(options); ans = options.indexOf(c); }
    while (options.length < n) options.push('');
    const stem = arT(r.q || r.stem); const nopic = !!spec.pic && !/الصور[ةه]/.test(stem);
    return { ...base, stem, options, ans: Math.max(0, ans), warn: ans0 < 0 || dup || !r.q || nopic, why: ans0 < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : dup ? 'خياران متطابقان' : nopic ? 'السؤال لا يشير إلى الصورة' : '' };
  }
  if (spec.kind === 'tf') { const a = r.answer === true || String(r.answer).toLowerCase() === 'true' || r.answer === 'صح'; return { ...base, s: arT(r.s), ans: a, fix: arT(r.fix), warn: !r.s }; }
  if (spec.kind === 'match') return { ...base, a: arT(r.a), b: arT(r.b), warn: !r.a || !r.b };
  if (spec.kind === 'term') { const s = arT(r.s).replace(/_{2,}|\.{4,}|…+/, '..........'); return { ...base, s, answer: arT(r.answer), warn: !r.s || !r.answer || !/\.{10}/.test(s) }; }
  if (spec.kind === 'classify') {
    const cats = (Array.isArray(r.cats) ? r.cats : []).map(arT).filter(Boolean).slice(0, 3);
    const items = (Array.isArray(r.items) ? r.items : []).map((x) => ({ w: arT(x && x.w), cat: arT(x && x.cat) })).filter((x) => x.w && cats.includes(x.cat)).slice(0, spec.n || 4);
    return { ...base, cats, words: items, warn: cats.length < 2 || items.length < Math.min(4, spec.n || 4) };
  }
  if (spec.kind === 'order') {
    const items = (Array.isArray(r.items) ? r.items : []).map(arT).filter(Boolean).slice(0, spec.n || 4);
    let perm = shuffle(items.map((_, i) => i)); if (perm.every((x, i) => x === i) && perm.length > 1) perm = [...perm.slice(1), perm[0]];
    return { ...base, head2: arT(r.head), items, perm, warn: items.length < 3 };
  }
  // مقالي
  const steps0 = (Array.isArray(r.steps) ? r.steps : []).map((x) => ({ t: arT(x && (x.t || x)), mk: Math.max(0, +(x && x.mk) || 0) })).filter((x) => x.t).slice(0, 6);
  const it = { ...base, form: spec.form || 'explain', q: arT(r.q), answer: arT(r.answer), steps: steps0, table: null, calc: null };
  if (spec.form === 'compare' && r.table && Array.isArray(r.table.rows)) {
    const cols = (Array.isArray(r.table.cols) ? r.table.cols : []).map(arT).slice(0, 2);
    const rows = r.table.rows.map((x) => ({ aspect: arT(x && x.aspect), a: arT(x && x.a), b: arT(x && x.b) })).filter((x) => x.aspect).slice(0, Math.max(2, spec.mk));
    if (cols.length === 2 && rows.length) it.table = { cols, rows };
  }
  if (spec.form === 'calc' && r.calc && r.calc.formula) {
    const vars = {}; Object.entries(r.calc.vars || {}).forEach(([k, v]) => { vars[k] = scNum(v); });
    const got = scEvalFormula(r.calc.formula, vars); const said = scNum(r.calc.result);
    it.calc = { formula: String(r.calc.formula).slice(0, 40), vars, result: Number.isFinite(got) ? got : said, unit: arT(r.calc.unit) };
    if (Number.isFinite(got)) { it.gok = true; if (!Number.isFinite(said) || Math.abs(got - said) > 1e-6 * Math.max(1, Math.abs(got))) it.answer = `${scFmt(got)} ${it.calc.unit}`.trim(); }
  }
  const sum = it.steps.reduce((a, x) => a + x.mk, 0);
  if (it.steps.length && Math.abs(sum - spec.mk) > 0.01) { const each = Math.floor((spec.mk / it.steps.length) * 2) / 2; it.steps.forEach((x) => { x.mk = each; }); it.steps[it.steps.length - 1].mk = spec.mk - each * (it.steps.length - 1); }
  it.warn = !it.q || (!it.answer && !it.table);
  return it;
}
const scText = (it) => it.stem || it.s || it.q || (it.a ? it.a + ' ← ' + it.b : '') || (it.items || []).join('، ') || (it.words || []).map((x) => x.w).join('، ');
async function scRun(ex, avoid, onProg) {
  const p = ex.meta; const st = { sobj: '', sess: '', sreview: '' }; onProg && onProg(st);
  const errors = []; const Q = ex.sc.Q;
  divAssign(Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)), 'sc', p);
  const parts = Q.flatMap((q) => q.parts);
  const obj = parts.filter((pt) => ['mcq', 'tf', 'match', 'term'].includes(pt.kind)); const es = parts.filter((pt) => !['mcq', 'tf', 'match', 'term', 'diag'].includes(pt.kind));
  const gen = async (pt) => {
    for (let i = 0; i < pt.items.length; i += 10) {
      const part = pt.items.slice(i, i + 10);
      let r = null; for (let a = 0; a < 2 && !r; a++) { try { r = await scCall('science', part.map(scSpecOut), { nopts: pt.nopts || 4, avoid: [...((avoid && avoid[pt.kind]) || []), ...scRecent(p)].slice(0, 90) }, p); } catch (e) { if (a) throw e; } }
      part.forEach((s, j) => { pt.items[i + j] = scNorm((r.items || [])[j], s); });
    }
    for (let round = 0; round < 2; round++) { // ناقص؟ يُعاد فوراً
      const miss = pt.items.map((x, i) => (x.warn ? i : -1)).filter((i) => i >= 0); if (!miss.length) break;
      try { const r = await scCall('science', miss.map((i) => scSpecOut(pt.items[i])), { nopts: pt.nopts || 4, avoid: pt.items.map(scText).filter(Boolean) }, p); miss.forEach((i, j) => { const n = scNorm((r.items || [])[j], pt.items[i]); if (!n.warn) pt.items[i] = n; }); } catch { break; }
    }
    if (pt.kind === 'match') pt.perm = scPerm(pt.items.length);
    if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean));
  };
  const job = async (k, list) => { try { await Promise.all(list.map(gen)); st[k] = 'ok'; } catch (e) { st[k] = 'err'; errors.push(e.message); } onProg && onProg(st); };
  await Promise.all([job('sobj', obj), job('sess', es)]);
  st.sreview = 'rev'; onProg && onProg(st);
  await scReview(ex, p);
  parts.forEach((pt) => { if (pt.kind === 'match') pt.perm = scPerm(pt.items.length); if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean)); });
  st.sreview = 'ok'; onProg && onProg(st);
  return errors;
}
function scPerm(n) { let p; for (let t = 0; t < 20; t++) { p = shuffle(Array.from({ length: n }, (_, i) => i)); if (n < 2 || p.every((x, i) => x !== i)) break; } return p; }
const scReviewLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد]${it.picName ? ` [مع الفقرة صورة تُظهر: ${it.picName}]` : ''} ${it.stem} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${o}`).join(' ، ')} | الإجابة المعلَّمة: ${it.options[it.ans]}`
  : it.kind === 'tf' ? `[صح أم خطأ] ${it.s} | الحكم المعلَّم: ${it.ans ? 'صح (true)' : 'خطأ (false)'}`
    : it.kind === 'match' ? `[توصيل] العمود (أ): ${it.a} | ما يناسبه في العمود (ب): ${it.b}`
      : it.kind === 'term' ? `[المصطلح العلمي] ${it.s} | المصطلح المعلَّم: ${it.answer}`
        : it.kind === 'classify' ? `[تصنيف] الفئات: ${it.cats.join(' | ')} | ${it.words.map((x) => `${x.w} ← ${x.cat}`).join(' ، ')}`
          : it.kind === 'order' ? `[ترتيب] ${it.head2 || ''} | الترتيب المعلَّم: ${it.items.join(' ← ')}`
            : `[مقالي: ${SC_FORMN[it.form] || ''}] ${it.q} | الإجابة المعلَّمة: ${it.table ? it.table.rows.map((x) => `${x.aspect}: ${it.table.cols[0]} = ${x.a} ؛ ${it.table.cols[1]} = ${x.b}`).join(' ؛ ') : it.answer}`) + ` | الدرس: ${it.lesson} | الهدف: ${it.obj}`;
async function scReview(ex, p) {
  const list = []; ex.sc.Q.forEach((q) => q.parts.forEach((pt) => pt.items.forEach((it, j) => list.push([pt, j]))));
  const ask = async (pairs) => {
    const out = [];
    for (let i = 0; i < pairs.length; i += 12) {
      const part = pairs.slice(i, i + 12);
      try { const r = await scCall('science_review', part.map(([pt, j]) => scSpecOut(pt.items[j])), { review: part.map(([pt, j]) => scReviewLine(pt.items[j])) }, p); part.forEach((x, k) => out.push([x, (r.items || [])[k] || { ok: true }])); } catch { part.forEach((x) => out.push([x, { ok: true, skip: true }])); }
    }
    return out;
  };
  const fixWith = (it, fix) => {
    if (!fix) return false;
    if (it.kind === 'mcq') { const k = it.options.findIndex((o) => o === fix); if (k >= 0) { it.ans = k; return true; } }
    if (it.kind === 'tf' && /^(true|false|صح|خطأ)$/i.test(fix)) { it.ans = /true|صح/i.test(fix); return true; }
    if (it.kind === 'term' && fix.split(/\s+/).length <= 3) { it.answer = fix; return true; }
    return false;
  };
  // المراجِع الثاني ثم حَكَم ثالث مستقل لما يرفضه (اثنان من ثلاثة)، وإن رفضاها يُعتمد التصويب المتفق عليه أو تُعاد كتابتها
  const verdict = async (pairs) => {
    const todo = pairs.filter(([pt, j]) => !pt.items[j].gok);
    const r1 = (await ask(todo)).filter(([, v]) => !v.ok && !v.skip); if (!r1.length) return [];
    const m = new Map((await ask(r1.map(([x]) => x))).map(([x, v]) => [x, v])); const bad = [];
    r1.forEach(([x, v]) => { const w = m.get(x) || { ok: true }; if (w.ok || w.skip) return; const f1 = arT(v.fix); const f2 = arT(w.fix); const f = f1 && f2 ? (f1 === f2 ? f1 : '') : f1 || f2; const it = x[0].items[x[1]]; if (fixWith(it, f)) return; it.why = arT(w.why || v.why); bad.push(x); });
    return bad;
  };
  let bad = await verdict(list); const t0 = Date.now();
  for (let round = 0; round < 3 && bad.length && Date.now() - t0 < 60000; round++) {
    const base = bad.map(([pt, j]) => (round >= 1 ? scAltObj(pt.items[j], p) : pt.items[j]));
    try {
      const r = await scCall('science', base.map(scSpecOut), { avoid: bad.map(([pt, j]) => scText(pt.items[j])) }, p);
      const keep = [];
      bad.forEach(([pt, j], k) => { const n = scNorm((r.items || [])[k], { ...base[k] }); if (n.warn) keep.push(bad[k]); else pt.items[j] = n; });
      bad = [...keep, ...(await verdict(bad.filter((b) => !keep.includes(b))))];
    } catch { break; }
  }
  bad.forEach(([pt, j]) => { const it = pt.items[j]; it.warn = true; it.why = 'راجِع هذه الفقرة: ' + (it.why || 'لم تجتز المراجعة'); });
}
function scAltObj(it, p) {
  const s = scSpecOf(p); const c = s && s.chapters.find((x) => x.n === it.ch); if (!c) return it;
  const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[it.lv]; const pool = [];
  c.lessons.forEach((L, li) => (L[key] || []).forEach((o) => { if (o !== it.obj) pool.push({ li, o }); }));
  const pk = shuffle(pool.filter((x) => x.li === it.li))[0] || shuffle(pool)[0]; if (!pk) return it;
  const L = c.lessons[pk.li] || {}; return { ...it, li: pk.li, lesson: L.name || it.lesson, page: L.p || 0, ref: L.nt || '', obj: pk.o };
}
const SHIST_KEY = 'enjaz_sci_hist_v1';
const scRecent = (p) => divStems(60);
function scHistPush(f) { if (!isScF(f)) return; divRecord(scItems(f), scText); const h = lsGet(SHIST_KEY) || {}; h[scKey(f.meta)] = [...scItems(f).map(scText).filter(Boolean), ...(h[scKey(f.meta)] || [])].slice(0, 60); lsSet(SHIST_KEY, h); }
function scSub(p, chs) { const s = scSpecOf(p); return `العلوم · ${s ? s.grade : ''} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${ARD(chs.length)} فصول · ${SC_TMPL[scTmplOf(p)]}`; }
function scNewExam(p, chs, letter) { const pl = scPlan(p, chs); return { v: 1, subj: 'sc', meta: { ...p, tmpl: 'sc', chs: chs.map((c) => c.n), form: letter }, sc: { Q: pl.Q }, bp: { cells: pl.cells }, mcq: [], tf: [], essay: [] }; }
const scAvoid = (forms) => { const o = {}; forms.forEach((F) => F.sc && F.sc.Q.forEach((q) => q.parts.forEach((pt) => { (o[pt.kind] = o[pt.kind] || []).push(...pt.items.map(scText).filter(Boolean)); }))); return o; };
async function scGenerate() {
  const p = prefs(); const chs = selectedChapters();
  if (!scSpecOf(p)) { toast('لا يتوفر جدول مواصفات لهذا الصف والفصل بعد'); return; }
  if (!chs.length) { toast('اختر فصلاً واحداً على الأقل'); return; }
  if (!scOk(p)) { toast('مجموع الدرجات لا يساوي ' + ARD(SC_TOT[scModeOf(p.subject, p.sgrade, perK(p), p.stmpl)]) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  savePrefs();
  await divLoad('s:' + scKey(p), ((lsGet(SHIST_KEY) || {})[scKey(p)] || []));
  const ex = scNewExam(p, chs, 'A');
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], scSub(p, chs), SSECS);
  await scRun(ex, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await scGenerateForm(letters[i], true, i);
  FORMS.forEach(scHistPush);
  $('genBtn').disabled = false;
  gvFinish();
}
async function scGenerateForm(letter, auto, gi = 0) {
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter }; const s = scSpecOf(p); const chs = s.chapters.filter((c) => p.chs.includes(c.n));
  await divLoad('s:' + scKey(p));
  const ex = scNewExam(p, chs, letter);
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], scSub(p, chs), SSECS); }
  await scRun(ex, scAvoid(others), (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { scHistPush(ex); gvFinish(); }
}
async function scRegen(section, idx) {
  const m = /^q(\d+)p(\d+)$/.exec(section); if (!m) return;
  const pt = EXAM.sc.Q[+m[1]].parts[+m[2]]; const p = EXAM.meta;
  if (pt.kind === 'diag') { const s = scSpecOf(p); const chs = s.chapters.filter((c) => p.chs.includes(c.n)); pt.items.forEach((it) => { it.ci = chs.findIndex((c) => c.n === it.ch); scDiagPick(it, p, chs, it.pic); }); saveDraft(); renderEditor(); return; }
  const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section); rgBusy(host);
  try {
    const which = idx == null ? pt.items.map((_, i) => i) : [idx];
    divAssign(which.map((i) => pt.items[i]), 'sc', p, true);
    const r = await scCall('science', which.map((i) => scSpecOut(pt.items[i])), { nopts: pt.nopts || 4, avoid: [...which.map((i) => scText(pt.items[i])), ...pt.items.filter((_, i) => !which.includes(i)).map(scText)].filter(Boolean) }, p);
    const fresh = which.map((i, j) => scNorm((r.items || [])[j], pt.items[i]));
    const tmp = { sc: { Q: [{ parts: [{ ...pt, items: fresh }] }] } }; await scReview(tmp, p);
    which.forEach((i, j) => { pt.items[i] = tmp.sc.Q[0].parts[0].items[j]; });
    if (pt.kind === 'match') pt.perm = scPerm(pt.items.length);
    if (pt.kind === 'term') pt.bank = shuffle(pt.items.map((x) => x.answer).filter(Boolean));
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

// ----- التحرير -----
function scEditor() {
  const tg = (it) => `<span class="tag" title="${esc(it.obj)}"><b>ف${ARD(it.ch)}</b> · ${esc(it.lesson)} · ${MLVN[it.lv] || ''}${it.form ? ' · ' + SC_FORMN[it.form] : ''}${it.mk !== 1 ? ` · ${ARD(it.mk)} درجة` : ''}${it.gok ? ' · <span style="color:var(--acc)">✓ محسوبة</span>' : ''}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>`;
  const ar = (path, val, ph = '') => `<input type="text" dir="rtl" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  const opts = (path, it, uid) => `<div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="${uid}" data-ans="${path}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><span class="muted">${MLET[j]})</span><input type="text" dir="rtl" data-p="${path}.options.${j}" value="${esc(o)}"></label>`).join('')}</div>`;
  let h = ''; const nav = [];
  EXAM.sc.Q.forEach((q, qi) => q.parts.forEach((pt, pi) => {
    const sec = `q${qi}p${pi}`; const base = `sc.Q.${qi}.parts.${pi}`; let s = '';
    pt.items.forEach((it, i) => {
      const P = `${base}.items.${i}`; let b = '';
      if (it.kind === 'mcq') b = `${it.pic && SC_PIC.img[it.pic] ? `<img src="${scImg(it)}" alt="" title="${esc(it.picName || '')}" style="float:left;max-height:84px;max-width:44%;margin:0 8px 0 0;border:1px solid var(--line);border-radius:6px">` : ''}${ar(P + '.stem', it.stem)}${opts(P, it, sec + 'm' + i)}`;
      else if (it.kind === 'tf') b = `${ar(P + '.s', it.s)}<div class="seg tfseg" data-stf="${P}"><button data-v="1"${it.ans ? ' class="on"' : ''}>✓ صح</button><button data-v="0"${!it.ans ? ' class="on"' : ''}>✗ خطأ</button></div>${it.ans ? '' : `<label class="f" style="margin-top:6px">التصويب (في نموذج الإجابة)${ar(P + '.fix', it.fix)}</label>`}`;
      else if (it.kind === 'match') b = `<div class="row" style="gap:8px"><label class="f" style="flex:1">العمود (أ)${ar(P + '.a', it.a)}</label><label class="f" style="flex:1">ما يناسبه في العمود (ب)${ar(P + '.b', it.b)}</label></div>`;
      else if (it.kind === 'term') b = `<label class="f">الجملة (الفراغ = ..........)${ar(P + '.s', it.s)}</label><label class="f" style="margin-top:4px">المصطلح${ar(P + '.answer', it.answer)}</label>`;
      else if (it.kind === 'essay') b = `<label class="f">السؤال${ar(P + '.q', it.q)}</label>${it.table ? `<div class="msheet" style="border:0;padding:4px">${scCompareHTML(it, true)}</div>` : `<label class="f" style="margin-top:4px">الإجابة النموذجية${ar(P + '.answer', it.answer)}</label>`}`;
      else b = `<div class="msheet" style="border:0;padding:4px">${scPartHTML({ ...pt, items: [it] }, true)}</div>`;
      s += `<div class="it${it.warn ? ' warn' : ''}" data-sec="${sec}" data-i="${i}"><div class="it-h">${tg(it)}${rbtn(sec, i)}</div>${b}</div>`;
    });
    const mk = pt.items.reduce((a, x) => a + x.mk, 0);
    h += secCard(sec, `${q.t} — ${q.skill}${q.parts.length > 1 ? ` (${SC_LET[pi]})` : ''}`, ARD(mk), s || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
    if (!pi) nav.push(`<button data-go="${sec}">${AR_ORD[qi]}</button>`);
  }));
  $('secNav').innerHTML = nav.join('') + '<button data-go="coverage">جدول المواصفات</button>';
  $('edBody').innerHTML = h;
  scCoverage();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-stf] button'); if (!b || !EXAM || !isScF(EXAM)) return;
  setPath(b.closest('[data-stf]').dataset.stf + '.ans', b.dataset.v === '1'); saveDraft(); renderEditor();
});
function scCoverage() {
  const f = EXAM; const s = scSpecOf(f.meta); const chs = s ? s.chapters.filter((c) => f.meta.chs.includes(c.n)) : [];
  const all = scItems(f); const act = {}; all.forEach((it) => { const k = it.ch + it.lv; act[k] = (act[k] || 0) + it.mk; });
  const req = {}; ((f.bp && f.bp.cells) || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const warn = all.filter((x) => x.warn).length;
  let h = `<h2>جدول المواصفات <span class="muted" style="font-size:12px">المطلوب ← المحقق</span></h2><table class="cov"><tr><th>الفصل</th>${MLV.map((l) => `<th>${MLVN[l]}</th>`).join('')}<th>المجموع</th></tr>`;
  chs.forEach((c) => {
    const tr = MLV.reduce((a, l) => a + (req[c.n + l] || 0), 0); const ta = MLV.reduce((a, l) => a + (act[c.n + l] || 0), 0);
    h += `<tr><td title="${esc(c.title)}">ف${ARD(c.n)}</td>${MLV.map((l) => `<td>${ARD((req[c.n + l] || 0).toFixed(1)).replace('.', '٫')} ← <b>${ARD(act[c.n + l] || 0)}</b></td>`).join('')}<td>${ARD(tr.toFixed(1)).replace('.', '٫')} ← <b>${ARD(ta)}</b></td></tr>`;
  });
  h += `</table><div class="muted" style="margin-top:8px">المجموع: <b>${ARD(all.reduce((a, x) => a + x.mk, 0))}</b> درجة · ${ARD(all.length)} فقرة · ${esc(SC_TMPL[scTmplOf(f.meta)])}${warn ? ` · <span style="color:var(--pen)">${ARD(warn)} للمراجعة</span>` : ''}</div>`;
  $('coverage').innerHTML = h;
}

// ----- الورقة -----
function scHeaderHTML(m, ka) {
  if (coverAny()) return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverHTML();
  const s = scSpecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const tm = perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان';
  const Q = (EXAM.sc && EXAM.sc.Q) || []; const TOT = Q.reduce((a, q) => a + q.mk, 0);
  return `${ka ? '<div class="mkey">نموذج الإجابة</div>' : ''}<table class="mh"><tr>
  <td style="width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>${esc(mDir(m))}<br>${hasAr(m.school) ? esc(m.school) : 'مدرسة ..................'}</td>
  <td class="c" style="width:28%"><img src="${LOGO}" alt="" style="height:58px"></td>
  <td style="width:36%">المادة : العلوم<br>الصف : ${esc(s.grade || '')}<br>الزمن : ${esc(tm)}<br>التاريخ : &nbsp;&nbsp; / &nbsp;&nbsp; / ${yr}هـ</td></tr>
  <tr><td colspan="3" class="c">${perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`}</td></tr></table>
    ${perOf(m) ? perStuHTML(m) : `<table class="mh mn"><tr><td style="width:14%">اسم الطالب :</td><td style="width:50%"></td><td style="width:14%">رقم الجلوس :</td><td></td></tr></table>
  <table class="mh ag"><tr><th style="width:8%">السؤال</th><th style="width:9%">الدرجة</th><th style="width:12%">الدرجة بالأرقام</th><th style="width:19%">الدرجة بالأحرف</th><th>المصحح</th><th>المراجع</th><th>المدقق</th></tr>
  ${Q.map((q, i) => `<tr><td class="c">${AR_ORD[i]}</td><td class="c">${ARD(q.mk)}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
  <tr><td class="c"><b>المجموع</b></td><td class="c"><b>${ARD(TOT)}</b></td><td></td><td></td><td></td><td></td><td></td></tr></table>`}`;
}
const scAcOf = (m) => scTmplOf(m) === 'ac';
const scLines = (n) => '<div class="aln"></div>'.repeat(n);
// الرسم بأرقامه: دوائر مرقمة على الهامشين بخطوط إلى الأجزاء (أو على الرسم نفسه في الدورات)
function scDiagSVG(it) {
  const D = SC_PIC.diag[it.pic]; const src = SC_PIC.img[it.pic]; if (!D || !src) return '';
  const W = 760; const H = 570; const mg = 64; const TW = W + 2 * mg; let g = `<image href="${src}" x="${mg}" y="0" width="${W}" height="${H}"/>`;
  it.sel.forEach((mi, i) => {
    const m = D.marks[mi]; const px = mg + m.x * W; const py = m.y * H; const n = ARD(i + 1);
    if (m.side === 'N') { g += `<circle cx="${px}" cy="${py}" r="17" fill="#fff" stroke="#000" stroke-width="2.4"/><text x="${px}" y="${py + 7}" font-size="20" font-weight="700" text-anchor="middle" font-family="Arial">${n}</text>`; return; }
    const lx = m.side === 'L' ? 26 : TW - 26; const ex = lx + (m.side === 'L' ? 17 : -17);
    g += `<line x1="${px}" y1="${py}" x2="${ex}" y2="${py}" stroke="#000" stroke-width="2"/><circle cx="${px}" cy="${py}" r="4" fill="#000"/><circle cx="${lx}" cy="${py}" r="16" fill="#fff" stroke="#000" stroke-width="2.2"/><text x="${lx}" y="${py + 7}" font-size="20" font-weight="700" text-anchor="middle" font-family="Arial">${n}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${H}" viewBox="0 0 ${TW} ${H}">${g}</svg>`;
}
const scDiagRows = (it) => { const r = []; for (let i = 0; i < it.names.length; i += 2) r.push([i, i + 1].filter((j) => j < it.names.length)); return r; };
function scCompareHTML(it, ka) {
  const K = (t) => `<span class="mka">${esc(t)}</span>`;
  const rows = it.table ? it.table.rows : [{ aspect: '' }, { aspect: '' }];
  const cols = it.table ? it.table.cols : ['', ''];
  return `<table class="atb"><tr><th style="width:26%">وجه المقارنة</th><th>${esc(cols[0])}</th><th>${esc(cols[1])}</th></tr>${rows.map((r) => `<tr><td><b>${esc(r.aspect)}</b></td><td>${ka ? K(r.a) : ''}</td><td>${ka ? K(r.b) : ''}</td></tr>`).join('')}</table>`;
}
function scPartHTML(pt, ka) {
  const K = (t) => `<span class="mka">${t}</span>`;
  switch (pt.kind) {
    case 'mcq': return arMcqTable(pt.items, 0, ka);
    case 'tf': if (scAcOf(EXAM.meta)) return `<table class="mtf sact"><tr><th class="n">الرقم</th><th>العبارة</th><th class="a">ص / خ</th></tr>${pt.items.map((t, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${esc(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${esc(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? 'ص' : 'خ') : ''}</td></tr>`).join('')}</table>`;
      return `<table class="mtf">${pt.items.map((t, i) => `<tr><td class="n">${ARD(i + 1)}-</td><td>${esc(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${esc(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">${ka ? (t.ans ? '✓' : '✗') : '(&nbsp;&nbsp;&nbsp;&nbsp;)'}</td></tr>`).join('')}</table>`;
    case 'match': { const pm = pt.perm && pt.perm.length === pt.items.length ? pt.perm : pt.items.map((_, i) => i); const letOf = (i) => SC_LET[pm.indexOf(i)];
      if (scAcOf(EXAM.meta)) return `<table class="mmt sact"><tr><th class="n">الرقم</th><th>عمود ( أ )</th><th class="n">الحرف</th><th>عمود ( ب )</th><th class="a">الإجابة</th></tr>${pt.items.map((x, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${esc(x.a)}</td><td class="n">${SC_LET[i]}</td><td>${esc((pt.items[pm[i]] || {}).b || '')}</td><td class="a">${ka ? K(letOf(i)) : ''}</td></tr>`).join('')}</table>`;
      return `<table class="mmt"><tr><th class="n">م</th><th>العمود ( أ )</th><th class="a">الإجابة</th><th class="n">الحرف</th><th>العمود ( ب )</th></tr>${pt.items.map((x, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${esc(x.a)}</td><td class="a">${ka ? K(letOf(i)) : ''}</td><td class="n">${SC_LET[i]}</td><td>${esc((pt.items[pm[i]] || {}).b || '')}</td></tr>`).join('')}</table>`; }
    case 'term': return `<div class="abox">${(pt.bank && pt.bank.length ? pt.bank : pt.items.map((x) => x.answer)).map(esc).join(' &nbsp;–&nbsp; ')}</div>${pt.items.map((x, i) => `<div class="ado">${ARD(i + 1)}- ${ka ? esc(x.s).replace('..........', K(esc(x.answer))) : esc(x.s).replace('..........', '....................')}</div>`).join('')}`;
    case 'essay': return pt.items.map((it, i) => {
      let b = `<div class="ado"><div>${ARD(i + 1)}- ${esc(it.q)} <small>( ${mDeg(it.mk)} )</small></div>`;
      if (it.form === 'compare') b += scCompareHTML(it, ka);
      else if (ka) b += `<div class="mka">${esc(it.answer)}${it.steps && it.steps.length > 1 ? `<br><small>${it.steps.map((x) => `${esc(x.t)} ← ${ARD(x.mk).replace('.', '٫')}`).join(' ؛ ')}</small>` : ''}</div>`;
      else b += scLines(['calc', 'experiment', 'analyze', 'discuss'].includes(it.form) ? 3 : it.mk >= 2 ? 2 : 1);
      return b + '</div>';
    }).join('');
    case 'classify': { const it = pt.items[0]; if (!it || !it.cats) return '';
      return `<div class="abox">${shuffle(it.words.map((x) => x.w)).map(esc).join(' &nbsp;–&nbsp; ')}</div><table class="atb"><tr>${it.cats.map((c) => `<th>${esc(c)}</th>`).join('')}</tr><tr>${it.cats.map((c) => `<td style="height:60px">${ka ? K(it.words.filter((x) => x.cat === c).map((x) => esc(x.w)).join('، ')) : ''}</td>`).join('')}</tr></table>`; }
    case 'diag': { const it = pt.items[0]; if (!it || !it.pic) return '';
      return `<div class="sdg">${scDiagSVG(it)}</div><table class="dlb">${scDiagRows(it).map((r) => `<tr>${r.map((j) => `<td>${ARD(j + 1)}- ${ka ? K(esc(it.names[j])) : '<span class="dl"></span>'}</td>`).join('')}</tr>`).join('')}</table>`; }
    case 'order': { const it = pt.items[0]; if (!it || !it.items) return '';
      return `${it.head2 ? `<div class="ado"><b>${esc(it.head2)}</b></div>` : ''}<table class="atb">${it.perm.map((k) => `<tr><td style="width:14%">${ka ? K(ARD(k + 1)) : '(&nbsp;&nbsp;&nbsp;&nbsp;)'}</td><td>${esc(it.items[k])}</td></tr>`).join('')}</table>`; }
  }
  return '';
}
function scBody(ka) {
  const m = EXAM.meta; let h = scHeaderHTML(m, ka); const AC = scAcOf(m); if (AC) h += '<div class="sacw">';
  EXAM.sc.Q.forEach((q) => {
    const one = q.parts.length === 1;
    h += mQH(one ? `${q.t} : ${q.parts[0].head}` : `${q.t} : ${q.skill}`, mDeg(q.mk));
    q.parts.forEach((pt, pi) => {
      const mk = pt.items.reduce((a, x) => a + x.mk, 0);
      const hd = one ? '' : `<div class="ahd">${SC_LET[pi]}) ${pt.head} <small>( ${mDeg(mk)} )</small></div>`;
      // كل فقرة كتلة مستقلة، والعنوان مع أول فقرة حتى لا ينفصل عنها في آخر الصفحة
      const blocks = pt.kind === 'mcq' ? pt.items.map((_, i) => arMcqTable([pt.items[i]], i, ka)) : pt.kind === 'essay' ? pt.items.map((_, i) => scPartHTML({ ...pt, items: [pt.items[i]] }, ka).replace(/^<div class="ado"><div>١-/, `<div class="ado"><div>${ARD(i + 1)}-`)) : [scPartHTML(pt, ka)];
      blocks.forEach((b, i) => { h += i ? (pt.kind === 'mcq' ? b : `<div class="keep">${b}</div>`) : `<div class="keep">${hd}${b}</div>`; });
    });
  });
  if (AC) h += '</div>';
  h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
  if (ka) h += scReference();
  return h;
}
function scReference() {
  const f = EXAM; const s = scSpecOf(f.meta) || {}; const chs = (s.chapters || []).filter((c) => f.meta.chs.includes(c.n));
  const all = []; f.sc.Q.forEach((q, qi) => q.parts.forEach((pt, pi) => pt.items.forEach((it, i) => all.push({ ...it, no: `س${ARD(qi + 1)}${q.parts.length > 1 ? SC_LET[pi] : ''} - ${ARD(i + 1)}` }))));
  const act = {}; all.forEach((it) => { act[it.ch + it.lv] = (act[it.ch + it.lv] || 0) + it.mk; });
  const req = {}; ((f.bp && f.bp.cells) || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const fx = (x) => ARD((x || 0).toFixed(1)).replace('.', '٫'); const per = chs.reduce((a, c) => a + c.periods, 0);
  let h = `<div class="mref keypage"><h3>المرجعية : جدول الوزن النسبي ومصدر كل فقرة</h3>
  <p>المرجع: ${s.book ? esc(s.book) + '، و' : ''}جدول مواصفات العلوم ${esc(s.grade || '')} للفصل الدراسي ${f.meta.term === '2' ? 'الثاني' : 'الأول'} (${ARD(per)} حصة). وُزّعت الدرجات على الفصول بنسبة حصصها، ثم على مستويات الأهداف بنسبة عددها في كل فصل.</p>
  <table><tr><th rowspan="2">الفصل</th><th rowspan="2">الحصص</th>${MLV.map((l) => `<th colspan="2">${MLVN[l]}</th>`).join('')}<th colspan="2">المجموع</th></tr><tr>${'<th>المطلوب</th><th>المحقق</th>'.repeat(4)}</tr>`;
  chs.forEach((c) => { const r = MLV.map((l) => req[c.n + l] || 0); const a = MLV.map((l) => act[c.n + l] || 0); h += `<tr><td class="r">الفصل ${ARD(c.n)}: ${esc(c.title)}</td><td>${ARD(c.periods)}</td>${r.map((v, j) => `<td>${fx(v)}</td><td><b>${ARD(a[j])}</b></td>`).join('')}<td>${fx(r[0] + r[1] + r[2])}</td><td><b>${ARD(a[0] + a[1] + a[2])}</b></td></tr>`; });
  h += `</table><h3>المخطط التفصيلي: مصدر كل فقرة</h3><table><tr><th>الفقرة</th><th>الإجابة</th><th>الدرجة</th><th>المستوى</th><th>الفصل والدرس</th>${s.book ? '<th>الصفحة</th>' : ''}<th>الهدف (من جدول المواصفات)</th></tr>`;
  const ansOf = (it) => (it.kind === 'mcq' ? `${MLET[it.ans]}) ${esc(it.options[it.ans] || '')}` : it.kind === 'tf' ? (it.ans ? '✓' : '✗') : it.kind === 'match' ? esc(it.b) : it.kind === 'term' ? esc(it.answer) : it.kind === 'classify' ? 'تصنيف' : it.kind === 'order' ? 'ترتيب' : it.kind === 'diag' ? esc((it.names || []).join('، ')) : esc(it.answer || SC_FORMN[it.form] || ''));
  all.forEach((it) => { h += `<tr><td style="white-space:nowrap">${it.no}</td><td>${ansOf(it)}</td><td>${ARD(it.mk)}</td><td>${MLVN[it.lv]}</td><td class="r">${ARD(it.ch)}-${ARD(it.li + 1)} ${esc(it.lesson)}</td>${s.book ? `<td>${it.page ? ARD(it.page) : ''}</td>` : ''}<td class="r">${esc(it.obj)}</td></tr>`; });
  return h + '</table></div>';
}

// ----- Word -----
function scDocx(D, ka) {
  const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const T = (t, o = {}) => new D.TextRun({ text: String(t ?? ''), font: 'Sakkal Majalla', size: o.size || 28, sizeComplexScript: o.size || 28, bold: o.b, boldComplexScript: o.b, color: o.red ? 'C00000' : undefined, rightToLeft: true });
  const P = (runs, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, keepNext: !!o.keep, keepLines: true, spacing: { before: o.before || 0, after: o.after ?? 40 }, children: Array.isArray(runs) ? runs : [T(runs, o)] });
  const C = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || ALL, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 30, bottom: 30, left: 80, right: 80 } });
  const Tb = (cols, rows) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows });
  const R = (cells, o = {}) => new D.TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined });
  const CEN = D.AlignmentType.CENTER; const m = EXAM.meta; const s = scSpecOf(m) || {}; const yr = ARD(String(m.year || '').trim()); const W = 10700;
  const k = []; const gap = (n = 80) => k.push(P('', { after: n }));
  const B = (t, o = {}) => C(P([T(t, { b: true, size: o.size || 24 })], { align: CEN, after: 0 }), o); const E = () => C(P('', { after: 0 }));
  const dots = () => P(''.padEnd(110, '.'), { after: 120 });
  if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 32 })], { align: CEN, after: 80 }));
  const lines = (arr) => arr.map((l) => P([T(l, { b: true })], { after: 0 }));
  k.push(Tb([3850, 3000, 3850], [
    R([C(lines(['المملكة العربية السعودية', 'وزارة التعليم', mDir(m), hasAr(m.school) ? m.school : 'مدرسة ..................'])), C([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 116, 62)] })]), C(lines(['المادة : العلوم', `الصف : ${s.grade || ''}`, `الزمن : ${perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان'}`, `التاريخ :      /      / ${yr}هـ`]))]),
    R([C(P([T(perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهاية الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`, { b: true })], { align: CEN, after: 0 }), { span: 3 })]),
  ]));
  const Q = EXAM.sc.Q;
  if (perOf(m)) { gap(100); k.push(Tb([1500, 5200, 1500, 1400], [R([B('اسم الطالب :'), E(), B('الدرجة'), B(`/ ${ARD(perTot(m))}`)], { h: 520 })])); } else {
  gap(60);
  k.push(Tb([1500, 5400, 1500, 2300], [R([B('اسم الطالب :'), E(), B('رقم الجلوس :'), E()], { h: 420 })]));
  gap(60);
  k.push(Tb([1100, 900, 1300, 2000, 1800, 1800, 1800], [R(['السؤال', 'الدرجة', 'بالأرقام', 'بالأحرف', 'المصحح', 'المراجع', 'المدقق'].map((x) => B(x, { fill: 'EEEEEE', size: 22 }))), ...Q.map((q, i) => R([B(AR_ORD[i], { size: 22 }), B(ARD(q.mk), { size: 22 }), E(), E(), E(), E(), E()], { h: 360 })), R([B('المجموع', { size: 22 }), B(ARD(Q.reduce((a, q) => a + q.mk, 0)), { size: 22 }), E(), E(), E(), E(), E()], { h: 360 })]));
  }
  if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); }
  const qhead = (t, mk) => { gap(140); k.push(Tb([8500, 1100, 1100], [R([C(P([T(t, { b: true })], { after: 0, keep: true }), { borders: NONE }), C(P('', { after: 0 })), C(P([T(mk, { b: true })], { align: CEN, after: 0 }))])])); gap(40); };
  const cell = (t, o = {}) => C(P([T(String(t ?? ''), { red: o.red, b: o.b, size: o.size })], { align: o.al || CEN, after: 0 }), { fill: o.fill });
  Q.forEach((q) => {
    const one = q.parts.length === 1;
    qhead(one ? `${q.t} : ${q.parts[0].head}` : `${q.t} : ${q.skill}`, mDeg(q.mk));
    q.parts.forEach((pt, pi) => {
      const mk = pt.items.reduce((a, x) => a + x.mk, 0);
      if (!one) k.push(P([T(`${SC_LET[pi]}) ${pt.head}`, { b: true }), T(`  ( ${mDeg(mk)} )`, { size: 22 })], { keep: true, after: 60 }));
      if (pt.kind === 'mcq') pt.items.forEach((it, i) => { const n = it.options.length; const cw = Math.floor(W / n); const pim = it.pic && SC_PIC.img[it.pic] && scImg(it); k.push(Tb(Array(n).fill(cw), [R([C(P([T(`${ARD(i + 1)}- ${it.stem}`, { b: true })], { after: 0, keep: true }), { span: pim ? n - 1 : n }), ...(pim ? [C(new D.Paragraph({ alignment: CEN, keepNext: true, children: [docxImgRun(D, pim, 76, 76)] }))] : [])]), R(it.options.map((o, j) => C(P([T(`${MLET[j]}) `, { b: true }), T(o, { red: ka && it.ans === j, b: ka && it.ans === j })], { after: 0 }), { fill: ka && it.ans === j ? 'FDE8E8' : undefined })))])); });
      else if (pt.kind === 'tf' && scAcOf(m)) k.push(Tb([800, 8400, 1500], [R(['الرقم', 'العبارة', 'ص / خ'].map((x) => B(x, { fill: 'E7E6E6', size: 22 }))), ...pt.items.map((t, i) => R([B(ARD(i + 1)), C(P([T(t.s), ...(ka && !t.ans && t.fix ? [T(`  ( الصواب: ${t.fix} )`, { red: true })] : [])], { after: 0 })), cell(ka ? (t.ans ? 'ص' : 'خ') : '', { red: true, b: true })], { h: 420 }))]));
      else if (pt.kind === 'tf') k.push(Tb([700, 8600, 1400], pt.items.map((t, i) => R([B(`${ARD(i + 1)}-`), C(P([T(t.s), ...(ka && !t.ans && t.fix ? [T(`  ( الصواب: ${t.fix} )`, { red: true, size: 24 })] : [])], { after: 0 })), C(P([T(ka ? (t.ans ? '✓' : '✗') : '(        )', { red: ka, b: true })], { align: CEN, after: 0 }))], { h: 400 }))));
      else if (pt.kind === 'match' && scAcOf(m)) { const pm = pt.perm && pt.perm.length === pt.items.length ? pt.perm : pt.items.map((_, i) => i); k.push(Tb([800, 4200, 900, 3200, 1600], [R(['الرقم', 'عمود ( أ )', 'الحرف', 'عمود ( ب )', 'الإجابة'].map((x) => B(x, { fill: 'E7E6E6', size: 22 }))), ...pt.items.map((x, i) => R([B(ARD(i + 1)), C(P([T(x.a)], { after: 0 })), B(SC_LET[i]), C(P([T((pt.items[pm[i]] || {}).b || '')], { after: 0 })), cell(ka ? SC_LET[pm.indexOf(i)] : '', { red: true, b: true })], { h: 420 }))])); }
      else if (pt.kind === 'match') { const pm = pt.perm && pt.perm.length === pt.items.length ? pt.perm : pt.items.map((_, i) => i); k.push(Tb([600, 3800, 1000, 900, 4400], [R(['م', 'العمود ( أ )', 'الإجابة', 'الحرف', 'العمود ( ب )'].map((x) => B(x, { fill: 'EEEEEE', size: 22 }))), ...pt.items.map((x, i) => R([B(ARD(i + 1)), C(P([T(x.a)], { after: 0 })), cell(ka ? SC_LET[pm.indexOf(i)] : '', { red: true, b: true }), B(SC_LET[i]), C(P([T((pt.items[pm[i]] || {}).b || '')], { after: 0 }))], { h: 420 }))])); }
      else if (pt.kind === 'term') { k.push(Tb([W], [R([C(P([T((pt.bank && pt.bank.length ? pt.bank : pt.items.map((x) => x.answer)).join('   –   '), { b: true })], { align: CEN, after: 0 }))])])); gap(40); pt.items.forEach((x, i) => { const [a, b] = String(x.s).split('..........'); k.push(P([T(`${ARD(i + 1)}- ${a || ''}`), T(ka ? x.answer : '....................', { red: ka, b: ka }), T(b || '')], { after: 80 })); }); }
      else if (pt.kind === 'essay') pt.items.forEach((it, i) => {
        k.push(P([T(`${ARD(i + 1)}- ${it.q}`), T(`  ( ${mDeg(it.mk)} )`, { size: 22 })], { keep: true, after: 40 }));
        if (it.form === 'compare') { const cols = it.table ? it.table.cols : ['', '']; const rows = it.table ? it.table.rows : [{ aspect: '' }, { aspect: '' }]; k.push(Tb([2700, 4000, 4000], [R(['وجه المقارنة', cols[0], cols[1]].map((x) => B(x, { fill: 'EEEEEE', size: 22 }))), ...rows.map((r) => R([B(r.aspect, { size: 22 }), cell(ka ? r.a : '', { red: true }), cell(ka ? r.b : '', { red: true })], { h: 520 }))])); gap(60); }
        else if (ka) k.push(P([T(it.answer, { red: true, b: true })], { after: 100 }));
        else for (let j = 0; j < (['calc', 'experiment', 'analyze', 'discuss'].includes(it.form) ? 3 : it.mk >= 2 ? 2 : 1); j++) k.push(dots());
      });
      else if (pt.kind === 'classify') { const it = pt.items[0]; if (it && it.cats) { k.push(P([T(shuffle(it.words.map((x) => x.w)).join('   –   '), { b: true })], { align: CEN, after: 60 })); const cw = Math.floor(W / it.cats.length); k.push(Tb(Array(it.cats.length).fill(cw), [R(it.cats.map((c) => B(c, { fill: 'EEEEEE', size: 22 }))), R(it.cats.map((c) => cell(ka ? it.words.filter((x) => x.cat === c).map((x) => x.w).join('، ') : '', { red: true })), { h: 800 })])); } }
      else if (pt.kind === 'diag') { const it = pt.items[0]; const im = it && SCPNG.get(scDiagSVG(it)); if (im) { k.push(new D.Paragraph({ alignment: CEN, keepNext: true, keepLines: true, children: [new D.ImageRun({ data: im.data, transformation: { width: 560, height: Math.round(560 * im.h / im.w) } })] })); k.push(Tb([W / 2, W / 2], scDiagRows(it).map((r) => R([0, 1].map((x) => { const j = r[x]; return C(P(j == null ? '' : [T(`${ARD(j + 1)}- `, { b: true }), T(ka ? it.names[j] : '..............................', { red: ka, b: ka })], { after: 0 }), { borders: NONE }); }), { h: 460 })))); } }
      else if (pt.kind === 'order') { const it = pt.items[0]; if (it && it.items) { if (it.head2) k.push(P([T(it.head2, { b: true })], { after: 40 })); k.push(Tb([1400, W - 1400], it.perm.map((j) => R([cell(ka ? ARD(j + 1) : '(      )', { red: ka, b: true }), C(P([T(it.items[j])], { after: 0 }))], { h: 420 })))); } }
      gap(40);
    });
  });
  { const tch = m.teacher && hasAr(m.teacher) ? m.teacher : '';
    k.push(new D.Paragraph({ alignment: CEN, bidirectional: true, children: [T('انتهت الأسئلة      مع تمنياتي لكم بالتوفيق والنجاح', { b: true }), ...(tch ? [new D.TextRun({ text: 'المعلم: ' + tch, bold: true, rightToLeft: true, break: 1, font: 'Sakkal Majalla', size: 28 })] : [])],
      frame: { type: 'alignment', width: 9000, height: tch ? 750 : 420, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } } })); }
  if (ka) {
    k.push(new D.Paragraph({ children: [new D.PageBreak()] }));
    k.push(P([T('المخطط التفصيلي : مصدر كل فقرة', { b: true, size: 30 })], { align: CEN, after: 100 }));
    const S = (t, o = {}) => C(P([T(String(t), { size: 20, b: o.b })], { align: o.al || CEN, after: 0 }), { fill: o.fill });
    const rows = [R(['الفقرة', 'الفصل والدرس', 'المستوى', 'الدرجة', 'الهدف'].map((x) => S(x, { b: true, fill: 'EEEEEE' })))];
    Q.forEach((q, qi) => q.parts.forEach((pt, pi) => pt.items.forEach((it, i) => rows.push(R([S(`س${ARD(qi + 1)}${q.parts.length > 1 ? SC_LET[pi] : ''} - ${ARD(i + 1)}`), S(`${ARD(it.ch)}-${ARD(it.li + 1)} ${it.lesson}`, { al: D.AlignmentType.RIGHT }), S(MLVN[it.lv] || ''), S(ARD(it.mk)), S(it.obj, { al: D.AlignmentType.RIGHT })])))));
    k.push(Tb([1200, 3000, 1000, 800, 4700], rows));
  }
  return k;
}

// صور العلوم (تُبنى من science_pics/embed.py)
/*@@include data/sc_pic.js@@*/
// جداول مواصفات العلوم: الفصول وحصصها، ودروسها وأهدافها بالمستويات، وملخص كل درس من كتاب الطالب
/*@@include data/sc_specs.js@@*/

// ===================== الرياضيات: اختبار وفق جدول المواصفات =====================
// جدول المواصفات لكل صف وفصل (من ملفات المواصفات الرسمية): الفصول وحصصها، ودروسها وأهدافها بمستويات
// المعرفة والتطبيق والاستدلال. توزَّع الدرجات الأربعون على الفصول بنسبة الحصص، ثم على المستويات بنسبة الأهداف،
// وكل فقرة مرتبطة بدرس وهدف محددين — فالذكاء الاصطناعي لا يختار ما يُغطّى.
/*@@include data/math_specs.js@@*/
const MGRADES = [['p1', 'الأول الابتدائي'], ['p2', 'الثاني الابتدائي'], ['p3', 'الثالث الابتدائي'], ['g4', 'الرابع الابتدائي'], ['g5', 'الخامس الابتدائي'], ['g6', 'السادس الابتدائي'], ['m1', 'الأول المتوسط'], ['m2', 'الثاني المتوسط'], ['m3', 'الثالث المتوسط']];
const MLV = ['م', 'ت', 'س']; const MLVN = { 'م': 'معرفة', 'ت': 'تطبيق', 'س': 'استدلال' };
const MLET = ['أ', 'ب', 'جـ', 'د'];
const ARD = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const isMathF = (f) => !!f && (f.subj === 'math' || f.subj === 'ar' || f.subj === 'sc'); // ورقة عربية (الرياضيات ولغتي والعلوم)
const isMath = () => (EXAM ? isMathF(EXAM) : prefs().subject === 'math');
const mspecKey = (p) => `${p.mgrade}-${p.term}`;
const mspecOf = (p) => MATH_SPECS[mspecKey(p)] || null;
const MSECS = ['mcq', 'tf', 'essay', 'review'];
// قوالب المرحلة المتوسطة: الأساسي، والتصحيح الآلي (١) و(٢) وفق نماذج المعلمين
const MT_CFG = { per10: { ess: [3], tf: 2, mt: 0 }, per10m: { ess: [3], tf: 2, mt: 0 }, per: { ess: [3, 2], tf: 5, mt: 0 }, std: { ess: [3, 3, 2, 2], tf: 10, mt: 0 }, a1: { ess: [2], tf: 13, mt: 0, auto: 1 }, a2: { ess: [2], tf: 8, mt: 5, auto: 1 }, c3: { ess: [3, 3, 2, 2], tf: 10, mt: 0 }, c2: { ess: [4, 4, 4, 3, 4, 4], tf: 7, mt: 0 } };
const isC23 = (m) => ['c2', 'c3'].includes(mtOf(m));
const mtOf = (m) => (m && perOf(m) && !/^p\d/.test(m.mgrade || '') ? 'per' + perSfx(perK(m)) : m && MT_CFG[m.mtmpl] && /^m\d/.test(m.mgrade || '') ? m.mtmpl : 'std');
const isAutoM = (m) => !!MT_CFG[mtOf(m)].auto;
const mSecsOf = (p) => (MT_CFG[mtOf(p)].mt ? ['mcq', 'mt', 'tf', 'essay', 'review'] : MSECS);
const MT_LET = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];
const AR_ORDS = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
const mSecOrder = (f) => [...((f.mcq || []).length || !(f.tf || []).length && !(f.essay || []).length ? ['mcq'] : []), ...((f.mt || []).length ? ['mt'] : []), ...((f.tf || []).length || !(f.essay || []).length ? ['tf'] : []), ...((f.essay || []).length || !(f.tf || []).length ? ['essay'] : [])];
const mQName = (f, sec) => 'السؤال ' + AR_ORDS[mSecOrder(f).indexOf(sec)];
const mQNo = (f, sec) => 'س' + ARD(mSecOrder(f).indexOf(sec) + 1);
// ترتيب العمود (ب) في التوصيل: ثابت للاختبار (المعاينة وWord ونموذج الإجابة)
function mMatchPerm(f) {
  const n = (f.mt || []).length; if (!n) return [];
  if (!Array.isArray(f.mperm) || f.mperm.length !== n) { let p; for (let t = 0; t < 20; t++) { p = shuffle(Array.from({ length: n }, (_, i) => i)); if (p.every((x, i) => x !== i)) break; } f.mperm = p; }
  return f.mperm;
}
const mMatchLet = (f, i) => MT_LET[mMatchPerm(f).indexOf(i)];
const MT_HINT = { per10: 'الاختبار الفتري (١٠ درجات): اختيار من متعدد (٥) · صح وخطأ (٢) · مقالي (٣). كل فقرة مرتبطة بدرس وهدف وتُولَّد من الأهداف.', per10m: 'الاختبار الفتري (١٠ درجات، نصف درجة للفقرة): اختيار من متعدد (٥) · صح وخطأ (٢) · مقالي (٣).', per: 'الاختبار الفتري (٢٠ درجة): السؤال الأول اختيار من متعدد (١٠) · الثاني صح وخطأ (٥) · الثالث مقالي (٥: ٣ + ٢). كل فقرة مرتبطة بدرس وهدف ومستوى من جدول المواصفات.', c3: 'نموذج ٣ صفحات (A3): الصفحة الأولى والثانية اختيار من متعدد (٢٠ درجة)، والثالثة صح وخطأ (١٠) ثم مقالي (١٠) في أربعة مربعات. التوزيع وفق جدول المواصفات.', c2: 'نموذج صفحتين: الصفحة الأولى اختيار من متعدد (١٠) وصح وخطأ (٧)، والثانية ثلاثة أسئلة مقالية (٢٣ درجة: ٤+٤ · ٤+٣ · ٤+٤) بمساحات إجابة منقّطة. التوزيع وفق جدول المواصفات.', a1: 'قالب التصحيح الآلي (١): السؤال الأول اختيار من متعدد (٢٥ درجة) · الثاني صح وخطأ (١٣ درجة) · الثالث مسألة (درجتان). الطالب يظلّل إجاباته في ورقة الإجابة، والتوزيع وفق جدول المواصفات.', a2: 'قالب التصحيح الآلي (٢): السؤال الأول اختيار من متعدد (٢٥ درجة) · الثاني توصيل (٥ درجات) · الثالث صح وخطأ (٨ درجات) · الرابع مسألة (درجتان). الطالب يظلّل إجاباته في ورقة الإجابة، والتوزيع وفق جدول المواصفات.' };
function mtHint() {
  const p = prefs(); const mid = /^m\d/.test(p.mgrade || ''); const w = $('mtmplWrap'); if (w) w.hidden = !mid || !!perOf(p);
  const mh = $('mathHint'); if (!mh || !(mid || (perOf(p) && !isPrimP(p)))) return; if (!mh.dataset.orig) mh.dataset.orig = mh.innerHTML;
  const t = MT_HINT[mtOf(p)] || mh.dataset.orig.split('<div')[0]; if (mh.firstChild.nodeValue !== t) mh.firstChild.nodeValue = t;
}
const MSEC_META = {
  mcq: ['اختيار من متعدد', 'السؤال الأول', 'fa-list-check'],
  tf: ['صح وخطأ', 'السؤال الثاني', 'fa-check-double'],
  essay: ['الأسئلة المقالية', 'السؤال الثالث', 'fa-pen-to-square'],
  mt: ['التوصيل', 'اختر من العمود (أ) ما يناسبه من العمود (ب)', 'fa-right-left'],
  review: ['مراجعة الإجابات', 'حلّ كل فقرة مرة ثانية والتحقق منها', 'fa-magnifying-glass'],
};

// ----- الإعداد -----
function subjUI() {
  const sj = prefs().subject; const m = sj === 'math'; const a = sj === 'ar'; const sc = sj === 'sc'; const rtl = m || a || sc;
  $('gradeF').hidden = rtl; $('mgradeF').hidden = !m; $('agradeF').hidden = !a; $('sgradeF').hidden = !sc;
  $('unitsWrap').hidden = rtl; $('mchsWrap').hidden = !(m || sc); $('scWrap').hidden = !sc;
  if (sc) { const pg = scPrimG($('sgrade').value); const tb = $('stmpl'); tb.querySelector('[data-v=prim]').hidden = !pg; tb.querySelector('[data-v=auto]').hidden = pg; tb.querySelector('[data-v=ac]').hidden = pg; tb.querySelector('[data-v=guide]').hidden = pg; const want = pg ? 'prim' : (tb.querySelector('.on:not([hidden])') || {}).dataset?.v || 'auto'; tb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === want)); $('stfBox').hidden = want !== 'guide'; renderChapters(); }
  $('tmplWrap').hidden = rtl; $('gcountBox').hidden = rtl || prefs().tmpl !== 'auto'; $('cmodeBox').hidden = rtl;
  $('mathHint').hidden = !m; $('arWrap').hidden = !a; $('alsWrap').hidden = !a; if (a) renderArLessons();
  if (m) renderChapters(); else if (!a && !sc) tmplUI();
  if (a) { const pg = arPrimG($('agrade').value); const mb = $('amodel'); mb.querySelector('[data-v=B]').hidden = pg; mb.querySelector('[data-v=C]').hidden = pg; mb.querySelector('[data-v=T]').hidden = !pg; const tb2 = mb.querySelector('[data-v=T]'); tb2.querySelector('b').textContent = /^p/.test($('agrade').value) ? 'النموذج الثاني' : 'النموذج الثاني — ثلاثة أسئلة'; tb2.querySelector('small').textContent = { p1: 'سؤالان (٢٠ + ٢٠): حروف وصور ومقاطع، ثم الضمائر وأسماء الإشارة والنسخ والإملاء', p2: 'سؤالان (٢٠ + ٢٠): النص والاستخراج والمقاطع، ثم الخط والأساليب والتصنيف والترتيب والإملاء', p3: 'خمسة أسئلة: الفهم ١١ · التراكيب ١٢ · التعبير الكتابي ٥ · الإملاء ٧ · الخط ٥' }[$('agrade').value] || 'فهم المقروء والأسلوب · الظاهرة الإملائية والصنف · الوظيفة النحوية والرسم الكتابي (كنماذج الرابع–السادس)'; const on = mb.querySelector('.on'); if (!on || on.hidden) mb.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === 'A')); }
  if (a) { const s2 = aspecOf(prefs()); $('arHint').dataset.na = s2 ? '' : '1'; if (!s2) toast('لا يتوفر جدول مواصفات لهذا الصف والفصل بعد'); }
  document.querySelectorAll('#directorate,#school,#teacher,#time').forEach((x) => { x.dir = 'auto'; x.classList.toggle('en', !rtl); });
  $('directorate').placeholder = rtl ? 'مكة / Makkah' : 'Makkah / مكة';
  { const c = dirCity($('directorate').value); if (c && document.activeElement !== $('directorate')) $('directorate').value = dirPhrase(c, rtl ? sj : 'en'); dirUI(); }
  if ($('subjSel')) $('subjSel').value = sj;
  { const t = $('time'); if (rtl && /^1\.5 hours$/i.test(t.value.trim())) t.value = a || sc ? 'ساعتان' : 'ساعتان ونصف'; else if (!rtl && /^ساعتان/.test(t.value.trim())) t.value = '1.5 hours'; }
  $('school').placeholder = rtl ? 'مدرسة …' : (C[$('grade').value] && C[$('grade').value].primary ? '... Primary School' : '... Intermediate School');
  $('teacher').placeholder = rtl ? 'اسم المعلم' : "Teacher's name";
}
// ----- دروس لغتي: مهارات الأول–الثالث المتوسط (حسب المكوّن) ونصوص الكتاب للابتدائي -----
function renderArLessons() {
  const box = $('alBox'); if (!box) return; const p = prefs(); const key = aspecKey(p); const sig = key + '|' + arLsKey();
  const spec = AR_SPECS[key]; const book = AR_BOOK[key]; const sk = lsSkip(arLsKey());
  const groups = []; if (spec) Object.keys(spec.comps).forEach((c) => { if (spec.comps[c].lessons.length > 1 && c !== 'hand') groups.push([c, AR_COMP[c], spec.comps[c].lessons.map((L) => L.n)]); });
  if (book) groups.push(['book', 'نصوص الكتاب', book.map((L) => L.n)]);
  $('alsWrap').hidden = !groups.length;
  box.innerHTML = groups.map(([g, t, names]) => `<div class="algt">${esc(t)}</div><div class="lsp" data-g="${g}">${names.map((n, i) => `<button type="button" class="lsx${(sk[g] || []).includes(i) ? '' : ' on'}" data-g="${g}" data-li="${i}"><bdi>${esc(n)}</bdi></button>`).join('')}</div>`).join('');
  arLsCount();
}
function arLsCount() { const all = document.querySelectorAll('#alBox .lsx'); const on = document.querySelectorAll('#alBox .lsx.on'); const c = $('alCount'); if (c) c.textContent = all.length ? `(${ARD(on.length)} من ${ARD(all.length)})` : ''; const a = $('alAll'); if (a) a.textContent = on.length === all.length ? 'إلغاء الكل' : 'تحديد الكل'; }
function arLsInit() {
  $('alBox').addEventListener('click', (e) => {
    const b = e.target.closest('.lsx'); if (!b) return; const g = b.dataset.g; const pn = b.closest('.lsp');
    if (b.classList.contains('on') && pn.querySelectorAll('.lsx.on').length <= 1) { toast('اترك درساً واحداً على الأقل في كل مجموعة.'); return; }
    b.classList.toggle('on'); lsSave(g, [...pn.querySelectorAll('.lsx:not(.on)')].map((x) => +x.dataset.li), arLsKey()); arLsCount(); savePrefs();
  });
  $('alAll').onclick = () => { const all = document.querySelectorAll('#alBox .lsx'); const allOn = [...all].every((x) => x.classList.contains('on')); document.querySelectorAll('#alBox .lsp').forEach((pn) => { const items = [...pn.querySelectorAll('.lsx')]; items.forEach((x, i) => x.classList.toggle('on', allOn ? i === 0 : true)); lsSave(pn.dataset.g, [...pn.querySelectorAll('.lsx:not(.on)')].map((x) => +x.dataset.li), arLsKey()); }); arLsCount(); savePrefs(); };
  for (const id of ['agrade', 'term']) $(id)?.addEventListener('change', () => setTimeout(() => { if (prefs().subject === 'ar') renderArLessons(); }, 0));
}
function renderChapters() {
  const p = prefs(); const s = p.subject === 'sc' ? scSpecOf(p) : mspecOf(p); const box = $('mchs');
  const mh = $('mathHint'); if (!mh.dataset.orig) mh.dataset.orig = mh.innerHTML;
  if (isPrimP(p)) { mh.firstChild.nodeValue = perOf(p) ? 'الاختبار الفتري للصفوف الأولية (٢٠ درجة): ٨ اختيار (ضع دائرة حول الإجابة) · ٢ صح وخطأ · أكمل · جمع وطرح رأسي تحسبهما الأداة · مسألة لفظية. المجموع ٢٠،' : 'قالب الصفوف الأولية: السؤال الأول ١٥ اختيار (ضع دائرة حول الإجابة) · الثاني ٣ صح وخطأ · الثالث أكمل · الرابع والخامس جمع وطرح رأسي تحسبهما الأداة · السادس مسألة لفظية. المجموع ٤٠، والتوزيع وفق جدول المواصفات.'; }
  else if (mh.dataset.orig && mh.firstChild.nodeValue !== mh.dataset.orig.split('<div')[0]) mh.firstChild.nodeValue = mh.dataset.orig.split('<div')[0];
  mtHint();
  if (!s) { box.innerHTML = '<div class="muted">لا يتوفر جدول مواصفات لهذا الصف والفصل بعد.</div>'; $('mCount').textContent = ''; return; }
  LSK_KEY = `${s.grade}|${p.term}`; const sk = lsSkip();
  box.innerHTML = s.chapters.map((c) => `<label title="${esc(c.title)}"><input type="checkbox" checked value="${c.n}"><span class="un">الفصل ${ARD(c.n)}</span><bdi>${esc(c.title)}</bdi><small class="muted">${ARD(c.periods)} حصة · ${ARD(c.lessons.length)} دروس</small><button type="button" class="lsb-t" data-ch="${c.n}">الدروس <span class="lsn"></span> ▾</button></label><div class="lsp" data-ch="${c.n}" hidden><button type="button" class="lsx all" data-ch="${c.n}">كل الدروس</button>${c.lessons.map((L, li) => `<button type="button" class="lsx${(sk[c.n] || []).includes(li) ? '' : ' on'}" data-ch="${c.n}" data-li="${li}"><bdi>${esc(L.name)}</bdi></button>`).join('')}</div>`).join('');
  lsCount();
  perApply('mchs', s.chapters.map((c) => c.periods));
  // الفترة الثانية في نماذج المعلمين: الثاني المتوسط (التناسب والتشابه + النسبة المئوية)، الثالث المتوسط (الدوال الخطية + المتباينات) — الفصل الأول
  { const per = perOf(p); const fix = { 'm2-1': [3, 4], 'm3-1': [3, 4] }[mspecKey(p)];
    if (per && fix) document.querySelectorAll('#mchs input').forEach((x) => { const on = fix.includes(+x.value); x.checked = per === '2' ? on : !on && +x.value <= 2; }); }
  mchsUI();
}
function mchsUI() {
  const all = [...document.querySelectorAll('#mchs input')]; const on = all.filter((x) => x.checked).length;
  $('mCount').textContent = all.length ? `(${ARD(on)} من ${ARD(all.length)})` : '';
  $('mAll').textContent = on === all.length ? 'إلغاء الكل' : 'تحديد الكل';
}
// ----- اختيار دروس محددة داخل الفصل: الدرس غير المختار يُفرَّغ من الأهداف فلا تُسحب منه أسئلة (ترقيم الدروس يبقى كما هو) -----
let LSK_KEY = '';
const lsSkip = (key) => ((lsGet('enjaz_lsk') || {})[key || LSK_KEY]) || {};
function lsSave(ch, list, key) { key = key || LSK_KEY; const all = lsGet('enjaz_lsk') || {}; const cur = all[key] || {}; if (list.length) cur[ch] = list; else delete cur[ch]; all[key] = cur; lsSet('enjaz_lsk', all); }
const arLsKey = () => `ar|${$('agrade') ? $('agrade').value : ''}-${$('term') ? $('term').value : ''}`;
function arSkipNow() { try { return lsSkip(arLsKey()); } catch { return {}; } }
function lsCount() {
  document.querySelectorAll('#mchs .lsp').forEach((pn) => { const all = pn.querySelectorAll('.lsx[data-li]'); const on = pn.querySelectorAll('.lsx.on[data-li]'); const t = document.querySelector(`#mchs .lsb-t[data-ch="${pn.dataset.ch}"] .lsn`); if (t) t.textContent = on.length === all.length ? '(الكل)' : `(${ARD(on.length)} من ${ARD(all.length)})`; });
}
function selectedChapters() {
  const s = prefs().subject === 'sc' ? scSpecOf(prefs()) : mspecOf(prefs()); if (!s) return [];
  const ids = [...document.querySelectorAll('#mchs input:checked')].map((i) => +i.value); const sk = lsSkip();
  return s.chapters.filter((c) => ids.includes(c.n)).map((c) => { const off = sk[c.n] || []; if (!off.length) return c; if (off.length >= c.lessons.length) return null; return { ...c, lessons: c.lessons.map((L, li) => (off.includes(li) ? { ...L, k: [], a: [], r: [] } : L)) }; }).filter(Boolean);
}

// ----- المخطط: توزيع الدرجات على الفصول والمستويات ثم على الدروس والأهداف -----
function mathCells(chs, total = 40) {
  // أوزان رسمية (جداول مواصفات العلوم ١٤٤٨هـ): c.off = درجات [معرفة، تطبيق، استدلال] لكل فصل من ٤٠؛ وإلا فبنسبة الحصص والأهداف
  const wt = (c) => (c.off ? c.off[0] + c.off[1] + c.off[2] : c.periods); const cn = (c) => c.off || c.cnt;
  const per = chs.reduce((a, c) => a + wt(c), 0) || 1; const cells = [];
  // أكبر باقٍ على مرحلتين: درجات كل فصل أولاً (المجموع ٤٠)، ثم مستوياته داخله (المجموع درجة الفصل)
  const lr = (arr, tot) => { arr.forEach((x) => { x.v = Math.floor(x.q + 1e-9); }); const rest = tot - arr.reduce((a, x) => a + x.v, 0); [...arr].sort((a, b) => b.q - b.v - (a.q - a.v)).slice(0, Math.max(0, rest)).forEach((x) => { x.v++; }); };
  const chT = chs.map((c) => ({ q: (total * wt(c)) / per })); lr(chT, total);
  chs.forEach((c, ci) => {
    const cc = cn(c); const s = cc[0] + cc[1] + cc[2] || 1;
    const row = MLV.map((lv, j) => ({ ci, lv, req: (chT[ci].q * cc[j]) / s, q: (chT[ci].v * cc[j]) / s }));
    lr(row, chT[ci].v); cells.push(...row);
  });
  cells.forEach((x) => { x.act = x.v; });
  return cells;
}
function mathBlueprint(chs, p) {
  if (isPrimP(p)) return mathBlueprintP(chs, p);
  const cells = mathCells(chs, perTot(p)); let cfg = MT_CFG[mtOf(p)]; const custom = isMcnt(p); const W = custom ? mcWof(p) : { mc: 1, tf: 1 }; if (custom) cfg = { ...cfg, tf: Math.round(+p.mtf * W.tf), ess: (MC_ES[mtOf(p)] || {})[+p.mess] || cfg.ess };
  // الأسئلة المقالية (الأساسي ١٠ درجات: ٣ + ٣ + ٢ + ٢ · التصحيح الآلي: مسألة بدرجتين) من خلايا التطبيق ثم الاستدلال، كل فقرة من فصل مختلف ما أمكن
  const ess = []; const usedCh = new Set();
  for (const m0 of cfg.ess) {
    let m = m0;
    const pick = (lvs, uniq) => cells.filter((x) => lvs.includes(x.lv) && x.v >= m && (!uniq || !usedCh.has(x.ci))).sort((a, b) => b.v - a.v)[0];
    let c = pick(['ت'], true) || pick(['س'], true) || pick(['ت', 'س'], false) || pick(MLV, false);
    if (!c) { c = [...cells].sort((a, b) => b.v - a.v)[0]; if (!c || !c.v) break; m = c.v; }
    c.v -= m; usedCh.add(c.ci); ess.push({ ci: c.ci, lv: c.lv, mk: m });
  }
  const toks = []; cells.forEach((x) => { for (let i = 0; i < x.v; i++) toks.push({ ci: x.ci, lv: x.lv }); });
  // صح وخطأ (١٠): المعرفة أولاً موزعة على الفصول، ثم التطبيق
  const tf = [];
  for (const lv of MLV) {
    let added = true;
    while (tf.length < cfg.tf && added) {
      added = false;
      for (let ci = 0; ci < chs.length && tf.length < cfg.tf; ci++) { const t = toks.find((x) => !x.used && x.ci === ci && x.lv === lv); if (t) { t.used = true; tf.push(t); added = true; } }
    }
  }
  // التوصيل (قالب التصحيح الآلي ٢): مفاهيم وتعريفات، موزعة على الفصول
  const mt = [];
  for (const lv of MLV) {
    let added = true;
    while (mt.length < cfg.mt && added) {
      added = false;
      for (let ci = 0; ci < chs.length && mt.length < cfg.mt; ci++) { const t = toks.find((x) => !x.used && x.ci === ci && x.lv === lv); if (t) { t.used = true; mt.push(t); added = true; } }
    }
  }
  const mcq = wfy(toks.filter((t) => !t.used), W.mc);
  // الأهداف: لكل فصل ومستوى قائمة بالتناوب على الدروس (شمول الدروس قبل التكرار)
  const queues = {};
  const queue = (ci, lv) => {
    const k = ci + lv; if (queues[k] && queues[k].length) return queues[k];
    const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[lv]; const ls = chs[ci].lessons.map((l, li) => divSort(shuffle(l[key].map((o) => ({ li, obj: o }))), chs[ci].n));
    const out = []; let more = true; while (more) { more = false; for (const L of shuffle(ls)) { const x = L.shift(); if (x) { out.push(x); more = true; } } }
    queues[k] = out; return out;
  };
  const objFor = (ci, lv) => {
    for (const l2 of [lv, 'ت', 'م', 'س']) { const q = queue(ci, l2); if (q.length) return { ...q.shift(), lv2: l2 }; }
    return { li: 0, obj: chs[ci].title, lv2: lv };
  };
  const mk = (kind) => (t) => {
    const c = chs[t.ci]; const o = objFor(t.ci, t.lv); const L = c.lessons[o.li] || {};
    return { kind, ci: t.ci, ch: c.n, chTitle: c.title, lesson: L.name || '', li: o.li, page: L.p || 0, ref: L.nt || '', lv: t.lv, obj: o.obj, mk: t.mk || 1 };
  };
  const byPos = (a, b) => a.ch - b.ch || a.li - b.li;
  const M = mcq.map(mk('mcq')).sort(byPos);
  // الأسئلة البيانية: من فقرات أهدافها تمثيل بياني أو مستوى إحداثي أو ميل أو خط أعداد، موزعة على الفصول
  const want = p.mgraphs == null ? 3 : +p.mgraphs; const G_RE = /بياني|التمثيل|الأعمدة|القطاعات|الدائرية|بالنقاط|بالخطوط|البيانات|الوسيط|المنوال|المتوسط الحسابي|الإحصاء|تمثيل (العلاقات|المعادلات|الدوال|موقف)|الخط الرأسي|المستوى الإحداثي|النظام الإحداثي|الإحداثي|المقطع|الميل|خط الأعداد|المستقيم/;
  const cand = shuffle(M.filter((it) => G_RE.test(it.obj + ' ' + it.lesson))); const usedC = new Set();
  for (const pass of [0, 1]) for (const it of cand) { if (M.filter((x) => x.graph).length >= want) break; if (it.graph || (pass === 0 && usedC.has(it.ch))) continue; it.graph = true; usedC.add(it.ch); }
  // رسوم تولّدها الأداة للرابع–السادس: كسور مظللة · محيط ومساحة بالأبعاد · زوايا
  if (/^m[123]/.test(p.mgrade)) {
    const nv = perOf(p) ? 1 : 3; let have = 0; const used = new Set();
    const plan = [['mpyth', /فيثاغورس|المسافة بين نقطتين|الأبعاد في المستوى/], ['marea', /مساحة المثلث|شبة المنحرف|مساحة الدائرة|محيط الدائرة/], ['mapair', /الزوايا المتتامة|العلاقات بين الزوايا|علاقات الزوايا/], ['gtri', /المثلثات$|^المثلثات/], ['msolid', /حجم المنشور|حجم الاسطوانة|حجم الأسطوانة/], ['mstat', /الساق|الصندوق|المدرجات|مقاييس النزعة|مقاييس التشتت/], ['mslope', /الميل|ميل المستقيم|معدل التغير|المعدل الثابت/], ['msys', /نظام من معادلتين خطيتين بيانيًا/], ['mpar', /الدوال التربيعية بيانيًّا|الدوال التربيعية|المعادلات التربيعية بيانيًّا/], ['mpt', /المستوى الاحداثي|الأزواج المرتبة/]];
    for (const [k, re] of shuffle(plan)) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch) && re.test(x.lesson))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; used.add(c[0].ch); have++; }
    // إن لم يكفِ: ما يوافق عنوان الفصل (دون الدرس)
    const CH = { mpyth: /فيثاغورس|الجذرية/, marea: /الأشكال الثنائية|المساحة والحجم/, mapair: /المضلعات|الاستدلال المكاني/, msolid: /الأشكال الثنائية|المساحة والحجم/, mstat: /الإحصاء/, mslope: /الدوال الخطية|العلاقات والدوال/, msys: /أنظمة/, mpar: /الدوال التربيعية/, mpt: /الأعداد الصحيحة/ };
    for (const k of shuffle(Object.keys(CH))) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch) && CH[k].test(x.chTitle))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; used.add(c[0].ch); have++; }
  }
  if (/^g[456]/.test(p.mgrade)) {
    const nv = perOf(p) ? 1 : 3; let have = 0; const used = new Set();
    const plan = [['gfrac', /الكسور|الكسر|الأعشار|الاجزاء|الأجزاء|النسب المئوية|العشرية/], ['gcirc', /محيط الدائرة/], ['gperim', /محيط|المحيط/], ['garea', /مساحة|المساحة/], ['gangle', /الزوايا|زاوية|مفردات هندسية/], ['gtri', /المثلثات|المثلث/]];
    for (const [k, re] of shuffle(plan)) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch) && !(k === 'gperim' && /الدائرة/.test(x.lesson)) && re.test(x.lesson + ' ' + (k === 'gfrac' ? x.chTitle : '')))); if (!c.length) continue; c[0].vis = k; c[0].grade = p.mgrade; used.add(c[0].ch); have++; }
  }
  return {
    cells: cells.map((x) => ({ ch: chs[x.ci].n, lv: x.lv, req: x.req, act: x.act })),
    mcq: M, tf: wfy(tf, W.tf).map(mk('tf')).sort(byPos), essay: ess.map(mk('essay')).sort(byPos), mt: mt.map(mk('match')).sort(byPos), custom,
  };
}

// السالب يسار العدد (-٧ لا ٧-): يُغلَّف في كتلة تُكتب من اليسار — للعلوم ولغتي (الرياضيات تفعلها mHTML)
function negFix(root) {
  const re = /(^|[\s(=،{[|×÷+;:<>≤≥])-([٠-٩٫]+(?:\/[٠-٩٫]+)?)/g; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let n;
  while ((n = w.nextNode())) { if (!/-[٠-٩]/.test(n.data) || n.parentElement.closest('.ng,svg,style,script')) continue; list.push(n); }
  list.forEach((t) => {
    const txt = t.data; re.lastIndex = 0; let last = 0; let m; const f = document.createDocumentFragment();
    while ((m = re.exec(txt))) { f.append(txt.slice(last, m.index) + m[1]); const sp = document.createElement('span'); sp.className = 'ng'; sp.innerHTML = '<span class="nb"></span><i class="sg">-</i>'; sp.firstChild.textContent = m[2]; f.append(sp); last = re.lastIndex; }
    if (last) { f.append(txt.slice(last)); t.replaceWith(f); }
  });
}
// ----- النصوص الرياضية -----
// تطبيع: أرقام هندية، فاصلة عشرية «٫»، ×، ومسافات
const mMax5 = () => { const e = document.getElementById('mMax5'); return !!(e && e.checked); };
const mNoMul = () => { const e = document.getElementById('mNoMul'); return !!(e && e.checked); };
function mfix(s) {
  s = mfix0(s); return mNoMul() ? s.replace(/([٠-٩])[ \u00a0]*×[ \u00a0]*(?=(?<![A-Za-zء-ي])[س-يa-zA-Z](?![A-Za-zء-ي]))/g, '$1') : s;
}
function mfix0(s) {
  // ‎\f و‎\t داخل JSON رمزا تحكم: «\frac» تصل «rac{» و«\times» تصل «imes» — نعيدهما
  return String(s ?? '').replace(/\\?f?rac\s*\{/g, '\\frac{').replace(/(^|[\s\t])\\?t?imes(?=[\s\d٠-٩(]|$)/g, '$1×').replace(/[۰-۹]/g, (d) => '٠١٢٣٤٥٦٧٨٩'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
    .replace(/([٠-٩])\.([٠-٩])/g, '$1٫$2').replace(/\*/g, '×').replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\le(q)?/g, '≤').replace(/\\ge(q)?/g, '≥').replace(/\\neq/g, '≠').replace(/[\u0007\\]?(?:a)?pprox(?![A-Za-z])/g, '≈').replace(/\\(?:cdot|bullet)(?![A-Za-z])/g, '·').replace(/\\pm(?![A-Za-z])/g, '±').replace(/\\circ(?![A-Za-z])/g, '°').replace(/\\%/g, '٪').replace(/\\(?:text|mathrm|textbf)\{([^{}]*)\}/g, '$1').replace(/\\(?:left|right)(?![A-Za-z])/g, '').replace(/\\sqrt/g, '√').replace(/\\pi/g, 'π')
    .replace(/\\\(|\\\)|\$/g, '').replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ')
    .replace(/(^|\s)(هو|هي|تساوي|يساوي|وهو|وهي)[-−](?=[٠-٩])/g, '$1$2 -')
    .replace(/(^|[\s(=،{[|;:])([٠-٩]+(?:٫[٠-٩]+)?)[-−](?=$|[\s)،}\]|.؟:؛])/g, '$1-$2')
    .replace(/(^|[\s(=<>≤≥،{[|×÷+;:])[−–—‐](?=[٠-٩\\√(]|[س-ي]|[a-zA-Z])/g, '$1-')
    // كسر مكتوب بشرطة مائلة (٧٥/٥ أو س/٨) يصير كسراً عمودياً: البسط فوق والمقام تحت (لا يُعاد ترتيبه في الصفحة العربية)
    .replace(/(?<![ء-يA-Za-z٠-٩٫\\}{\/.])([٠-٩]+(?:٫[٠-٩]+)?|[س-يa-zA-Z])\s*\/\s*([٠-٩]+(?:٫[٠-٩]+)?|[س-يa-zA-Z])(?![ء-يA-Za-z٠-٩٫\/])/g, (m0, a, b) => (/[٠-٩]/.test(a + b) ? `\\frac{${a}}{${b}}` : m0)).trim();
}
// إلى HTML: الكسر \frac{a}{b} عمودي، الأس ^، والسالب يُكتب يسار العدد كما في الكتاب، والطرح «−»
// المعادلات والعمليات (٥٦ ÷ ٤ = ١٤ ، ص = ٢س + ٤) تُكتب من اليسار إلى اليمين كما في الكتاب، فلا تنقلب في الصفحة العربية
const MQ_T = String.raw`(?:<span class="mixn">.*?</span></span></span>|<span class="pw">.*?</sup></span>|<span class="fr">.*?</span></span>|<span class="ng">.*?<i class="sg">-</i></span>|<span class="rt">.*?<i class="rk">√</i></span>|<sup>(?:[^<]|<bdi[^>]*>[^<]*</bdi>)*</sup>|[²³¹⁰⁴-⁹]|[٠-٩]+(?:٫[٠-٩]+)?|(?<![A-Za-zء-ي])[س-يa-zA-Z](?![A-Za-zء-ي])|[=≤≥≠≈÷×+−\-٪%()|:]|&lt;|&gt;)`;
const MQ_RE = new RegExp(`${MQ_T}(?:[ \u00a0]*${MQ_T})*`, 'g');
function mWrapLTR(h) {
  // الأقواس غير المتوازنة على طرفي المعادلة (مثل «٣٨ = ٤٩ − ١١ (السباحة فقط)») تبقى خارج الفقاعة اليسارية حتى لا ينفصل القوس عن قرينه
  const bal = (x) => { let d = 0; for (const c of x.replace(/<[^>]*>/g, '')) { if (c === '(') d++; else if (c === ')') d--; } return d; };
  return h.replace(MQ_RE, (m) => {
    if (!(/[=≤≥≠≈÷×+]|&lt;|&gt;|class="fr"|class="rt"/.test(m) && m.length > 2)) return m;
    let t = m; let pre = ''; let post = '';
    for (let g = 0; g < 4 && bal(t) < 0 && /^[ \u00a0]*\)/.test(t); g++) { const k = t.match(/^[ \u00a0]*\)/)[0]; pre += k; t = t.slice(k.length); }
    for (let g = 0; g < 4 && bal(t) > 0 && /\([ \u00a0]*$/.test(t); g++) { const k = t.match(/\([ \u00a0]*$/)[0]; post = k + post; t = t.slice(0, -k.length); }
    return pre + (t.length > 2 ? `<span class="mqx">${t}</span>` : t) + post;
  });
}
function mHTML(s) {
  let h = esc(mfix(s)).replace(/[ \u00a0]*؟/g, '\u00a0\u2009؟'); // مسافة قبل علامة الاستفهام فلا تلتصق بالكلمة أو العدد أو الجذر
  // الأس السالب ^-٢ و^(-٢) و^{-٢}: يصير أساً مرفوعاً وسالبه في فقاعة LTR (لا تتسرّب علامة ^ ولا ينقلب السالب)
  h = h.replace(/\^(?:\{|\()?[-−]([٠-٩]+(?:٫[٠-٩]+)?|[س-يa-zA-Z])(?:\}|\))?/g, '<sup>-$1</sup>');
  const ngIn = (x) => x.replace(/^-([٠-٩٫]+|[س-يa-zA-Z])$/, '<b class="ngi">$1<i class="sg">-</i></b>');
  for (let i = 0; i < 3; i++) h = h.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `<span class="fr"><span>${ngIn(a)}</span><span>${ngIn(b)}</span></span>`);
  // العدد الكسري (٣ ٥/٦): العدد الصحيح على يسار الكسر كما في الكتاب، ويُعزل في فقاعة LTR حتى لا تقلبه خوارزمية الاتجاه في الصفحة العربية
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)(-?)([٠-٩]+)[ \u00a0]*(<span class="fr"><span>[٠-٩]+<\/span><span>[٠-٩]+<\/span><\/span>)/g, (_, pre, sg, w, fr) => { const m = `<span class="mixn"><span class="mw">${w}</span>${fr}</span>`; return pre + (sg ? `<span class="ng ngf"><span class="nb">${m}</span><i class="sg">-</i></span>` : m); });
  h = h.replace(/√\s*(?:\{([^{}]*)\}|\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)|([٠-٩٫a-zA-Zء-ي]+))/g, (_, a, b, c) => `<span class="rt"><span>${a ?? b ?? c}</span><i class="rk">√</i></span>`);
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)[-−](<span class="rt">.*?<i class="rk">√<\/i><\/span>)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/([٠-٩a-zA-Zس-ي])²/g, '$1^٢').replace(/([٠-٩a-zA-Zس-ي])³/g, '$1^٣');
  h = h.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/\^([٠-٩a-zA-Zس-ي]+)/g, '<sup>$1</sup>');
  h = h.replace(/(^|[\s(=<>≤≥،{[|×÷+;:]|&lt;|&gt;)-(<span class="fr">.*?<\/span><\/span>)/g, '$1<span class="ng ngf"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)-([٠-٩٫]+(?:\/[٠-٩٫]+)?)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)-([س-يa-zA-Z](?![س-يa-zA-Z])(?:<sup>[^<]*<\/sup>)?)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/([٠-٩]+(?:٫[٠-٩]+)?|(?<![A-Za-zء-ي])[س-يa-zA-Z](?![A-Za-zء-ي]))<sup>([^<]*)<\/sup>/g, '<span class="pw"><bdi class="pb">$1</bdi><sup>$2</sup></span>');
  h = h.replace(/(^|[\s(=،{[|×÷+;:]|&lt;|&gt;|≤|≥)-(<span class="rt">.*?<\/i><\/span>)/g, '$1<span class="ng"><span class="nb">$2</span><i class="sg">-</i></span>');
  h = h.replace(/<sup>([-−][^<]*)<\/sup>/g, '<sup><bdi class="pb">$1</bdi></sup>'); // سالب الأس في فقاعة LTR
  return mWrapLTR(h.replace(/ - /g, ' − ').replace(/\^/g, ''));
}
const mText = (s) => mfix(s).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\^\{?([^{}\s]+)\}?/g, '^$1');

// ----- التوليد -----
async function mathCall(section, items, ctx, p) {
  const s = MATH_SPECS[mspecKey(p)];
  const body = { section, grade: s ? s.grade : '', term: p.term === '2' ? 'الثاني' : 'الأول', difficulty: p.diff, items, ctx: { simple: !!p.simple, names: [...pick(['محمد', 'خالد', 'فهد', 'سعد', 'عبدالله', 'فيصل', 'تركي', 'ناصر', 'سلمان', 'يوسف'], 3), ...pick(['سارة', 'نورة', 'ريم', 'هند', 'لمى', 'جود', 'مها', 'أمل'], 3)], nums: divNums(p), scenes: divScenes('math', 4), diff: p.diff, ...(ctx || {}) } };
  return genInvoke(body);
}
const mspecOut = (it) => ({ kind: it.kind, ch: it.ch, chTitle: it.chTitle, lesson: it.lesson, obj: it.obj, lv: it.lv, mk: it.mk, graph: !!it.graph, ref: it.ref || '', angle: it.angle || '', want: it.want || '' });
const mSame = (a, b) => mfix(a).replace(/\s+/g, '') === mfix(b).replace(/\s+/g, '');
function mNorm(raw, spec) {
  if (spec.vis && spec.kind === 'mcq') return primVisItem(spec);
  const base = { ...spec, warn: false, why: '', gok: false, fixed: false };
  if (spec.kind === 'mcq') {
    const g = gClean(raw?.graph); const og0 = Array.isArray(raw?.optionGraphs) ? raw.optionGraphs.slice(0, 4).map(gClean) : null;
    const og = og0 && og0.length === 4 && og0.every(Boolean) ? og0 : null;
    if (og) { // رسم في كل خيار: نص الخيار اختياري، والإجابة رقم الخيار
      const options = (Array.isArray(raw?.options) ? raw.options : []).slice(0, 4).map(mfix); while (options.length < 4) options.push('');
      let ans = Number.isInteger(+raw?.answer_index) ? +raw.answer_index : -1; if (ans < 0 || ans > 3) ans = options.findIndex((o) => o && mSame(o, raw?.answer));
      const it = { ...base, q: mfix(raw?.q || raw?.stem), options, og, g: null, verify: raw?.verify || '', ans: Math.max(0, ans), warn: ans < 0 || !raw?.q, why: ans < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : '' };
      gApplyVerify(it); return it;
    }
    const options = (Array.isArray(raw?.options) ? raw.options : []).map(mfix).filter(Boolean).slice(0, 4);
    const ans = options.findIndex((o) => mSame(o, raw?.answer));
    const dup = new Set(options.map((o) => o.replace(/\s+/g, ''))).size !== options.length;
    while (options.length < 4) options.push('');
    const it = { ...base, sys: (Array.isArray(raw?.sys) ? raw.sys : []).slice(0, 2).map(mfix).filter(Boolean), q: mfix(raw?.q || raw?.stem), options, g, og: null, verify: raw?.verify || '', ans: Math.max(0, ans), warn: ans < 0 || dup || !raw?.q, why: ans < 0 ? 'لم تُحدَّد الإجابة الصحيحة' : dup ? 'خياران متطابقان' : '' };
    if (spec.graph && !g) { it.warn = true; it.why = 'لم يُرسل وصف الرسم — أعد توليد الفقرة'; }
    gApplyVerify(it); return it;
  }
  if (spec.kind === 'tf') {
    const a = raw?.answer === true || String(raw?.answer).toLowerCase() === 'true' || raw?.answer === 'صح';
    return { ...base, s: mfix(raw?.s), ans: a, fix: mfix(raw?.fix), warn: !raw?.s || (!!spec.want && a !== (spec.want === 'true')) };
  }
  if (spec.kind === 'fill') return { ...base, q: mfix(raw?.q), answer: mfix(raw?.answer), warn: !raw?.q || !raw?.answer };
  if (spec.kind === 'match') return { ...base, a: mfix(raw?.a), b: mfix(raw?.b), warn: !raw?.a || !raw?.b };
  if (spec.kind === 'word') { const n = (v) => { const x = gNums(String(v ?? '')); return x.length ? x[0] : NaN; }; return primWordFix({ ...base, q: mfix(raw?.q), a: n(raw?.a), b: n(raw?.b), op: raw?.op === '-' || raw?.op === '−' ? '-' : raw?.op === '+' ? '+' : '', unit: mfix(raw?.unit).slice(0, 20), answer: n(raw?.answer), warn: !raw?.q }); }
  if (spec.kind === 'calc') return { ...spec };
  const qn = mfix(raw?.q).replace(/\s+/g, '');
  let steps = (Array.isArray(raw?.steps) ? raw.steps : []).map((x) => ({ t: mfix(x?.t || x), mk: Math.max(0, +x?.mk || 0) })).filter((x) => x.t).slice(0, 6);
  // «ex» معطيات للطالب فقط: يُحذف منه ما يكشف الحل (سؤال يطلب كتابة معادلة/متباينة، أو سطر يطابق خطوة من الحل، أو بداية حساب معدل التغير/الميل)
  const nzs = (t) => String(t).replace(/[\s\u200e\u200f\u2066-\u2069]/g, '').replace(/[−–—]/g, '-');
  const formulate = /(اكتب|اكتبي|كوّن|كوِّن|صِغ|اشتق|عبّر)/.test(mfix(raw?.q)) && /(معادل|متباين|نظام|عبار)/.test(mfix(raw?.q));
  const solveQ = /(^|\s)(حل|حلّ|أوجد|جد|احسب|بسّط|اختصر)/.test(mfix(raw?.q));
  const leaks = (x) => formulate || /^(معدلالتغير|الميل|م=|ن=|المقطع|ص-ص)/.test(nzs(x)) || (!solveQ && !!steps.length && nzs(steps[steps.length - 1].t).includes(nzs(x)));
  const ex = (Array.isArray(raw?.ex) ? raw.ex : raw?.ex ? [raw.ex] : []).map(mfix).filter((x) => x && !qn.includes(x.replace(/\s+/g, '')) && !leaks(x)).slice(0, 3);
  const sum = steps.reduce((a, x) => a + x.mk, 0);
  if (steps.length && Math.abs(sum - spec.mk) > 0.01) { // نضبط الدرجات لتساوي درجة الفقرة
    const each = Math.floor((spec.mk / steps.length) * 2) / 2; steps.forEach((x) => { x.mk = each; }); steps[steps.length - 1].mk = spec.mk - each * (steps.length - 1);
  }
  return { ...base, sys: (Array.isArray(raw?.sys) ? raw.sys : []).slice(0, 2).map(mfix).filter(Boolean), q: mfix(raw?.q), ex, steps, answer: mfix(raw?.answer), nl: !!raw?.numberline, warn: !raw?.q || !steps.length };
}
// موضع الإجابة الصحيحة متوازن بين أ ب جـ د
function mBalance(list) {
  const pos = shuffle(Array.from({ length: list.length }, (_, i) => i % 4));
  list.forEach((q, i) => { if (q.warn || (!q.options[q.ans] && !q.og)) return; const t = pos[i]; [q.options[q.ans], q.options[t]] = [q.options[t], q.options[q.ans]]; if (q.og) [q.og[q.ans], q.og[t]] = [q.og[t], q.og[q.ans]]; q.ans = t; });
}
const gDesc = (g) => (g ? JSON.stringify(g) : '');
const mReviewLine = (it) => (it.kind === 'mcq' ? `[اختيار من متعدد] ${mText(it.q)}${it.g ? ' | الرسم في السؤال: ' + gDesc(it.g) : ''} | الخيارات: ${it.options.map((o, j) => `${MLET[j]}) ${mText(o)}${it.og ? ' [رسم: ' + gDesc(it.og[j]) + ']' : ''}`).join(' ، ')} | الإجابة المعلَّمة: ${MLET[it.ans]}) ${mText(it.options[it.ans])}`
  : it.kind === 'tf' ? `[صح أم خطأ] ${mText(it.s)} | الحكم المعلَّم: ${it.ans ? 'صح (true)' : 'خطأ (false)'}`
    : it.kind === 'fill' ? `[أكمل الفراغ] ${mText(it.q)} | الإجابة المعلَّمة: ${mText(it.answer)}`
    : it.kind === 'match' ? `[توصيل] العمود (أ): ${mText(it.a)} | ما يناسبه في العمود (ب): ${mText(it.b)} (يجب أن يكون صحيحاً ومنطبقاً عليه وحده)`
    : `[مقالي] ${mText(it.q)} ${it.ex.map(mText).join(' ؛ ')} | الناتج المعلَّم: ${mText(it.answer)}`) + ` | الدرس: ${it.lesson} | الهدف: ${it.obj}`;
// المراجعة الثانية: كل فقرة تُحل من جديد؛ الخاطئ يُصحَّح إن أمكن أو يُعاد توليده مرة ثم يُراجع، وما بقي يُعلَّم للمعلم
// ----- تحقق حسابي من الأداة نفسها: معادلة خطية بمتغير واحد (حل المعادلة / القيمة التي تجعلها صحيحة) -----
const M_VAR = 'سصعنملك';
function mLinParse(src, v) { // يعيد دالة تحسب العبارة عند س = x، أو null إن لم تكن عبارة بسيطة
  const t = String(src).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  const toks = t.match(/\d+(?:\.\d+)?|[()+\-*/]|./g) || [];
  for (let k = 0; k < toks.length; k++) { const c = toks[k]; if (/^[\d.]+$|^[()+\-*/]$/.test(c)) continue; if (c !== v) return null; if (/[ء-ي]/.test(toks[k + 1] || '') || /[ء-ي]/.test(toks[k - 1] || '')) return null; }
  return (x) => {
    let i = 0; const peek = () => toks[i];
    const factor = () => { const c = toks[i++]; if (c === '-') return -factor(); if (c === '+') return factor(); if (c === '(') { const e = expr(); if (toks[i++] !== ')') throw 0; return e; } if (c === v) return x; if (/^[\d.]+$/.test(c || '')) return parseFloat(c); throw 0; };
    const term = () => { let a = factor(); for (;;) { const c = peek(); if (c === '*') { i++; a *= factor(); } else if (c === '/') { i++; a /= factor(); } else if (c === '(' || c === v || /^[\d.]+$/.test(c || '')) a *= factor(); else return a; } };
    const expr = () => { let a = term(); for (;;) { const c = peek(); if (c === '+') { i++; a += term(); } else if (c === '-') { i++; a -= term(); } else return a; } };
    try { const r = expr(); return i === toks.length ? r : NaN; } catch { return NaN; }
  };
}
function mSolveLin(text) { // { v, x } أو null
  const ok = new RegExp(`[0-9٠-٩٫.\\s+\\-−×÷()\\\\{}a-z${M_VAR}]`);
  const src = mfix(text); const eq = src.indexOf('='); if (eq < 0 || src.indexOf('=', eq + 1) >= 0 || /[<>≤≥|^√]/.test(src)) return null;
  let a = eq; while (a > 0 && ok.test(src[a - 1])) a--; let b = eq + 1; while (b < src.length && ok.test(src[b])) b++;
  const AL = /[ء-ي]/; while (a < eq && M_VAR.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > eq + 1 && M_VAR.includes(src[b - 1]) && AL.test(src[b] || '')) b--; // حرف من كلمة ملاصقة ليس متغيراً
  const L = src.slice(a, eq).trim(); const R = src.slice(eq + 1, b).trim(); if (!L || !R) return null;
  const vs = [...new Set((L + R).match(new RegExp(`[${M_VAR}]`, 'g')) || [])]; if (vs.length !== 1) return null;
  const v = vs[0]; const fl = mLinParse(L, v); const fr = mLinParse(R, v); if (!fl || !fr) return null;
  const f = (x) => fl(x) - fr(x); const f0 = f(0); const f1 = f(1); const f2 = f(2);
  if (![f0, f1, f2].every(Number.isFinite) || Math.abs(f2 - 2 * f1 + f0) > 1e-9 || Math.abs(f1 - f0) < 1e-12) return null;
  return { v, x: -f0 / (f1 - f0) };
}
function mNumOf(s, v) { // قيمة عددية من خيار أو ناتج مثل «س = -٥» أو «\frac{٣}{٢}»
  let t = mfix(s).replace(/\s+/g, ''); if (v) t = t.replace(new RegExp(`^${v}=`), ''); if (!t || /[ء-ي]/.test(t.replace(/\\frac/g, ''))) return NaN;
  const f = mLinParse(t, v || 'س'); return f ? f(0) : NaN;
}
// ===== فحوص برمجية لمعادلتين خطيتين بمتغيرين (س، ص): حل النظام، كون الحل منطقيًا، وعدم تكافؤ الخيارات =====
function mLinParseV(src, vars) { // دالة تحسب العبارة لقيم المتغيرات env، أو null
  const t = String(src).replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  const toks = t.match(/\d+(?:\.\d+)?|[()+\-*/]|./g) || [];
  for (let k = 0; k < toks.length; k++) { const c = toks[k]; if (/^[\d.]+$|^[()+\-*/]$/.test(c)) continue; if (!vars.includes(c)) return null; if (/[ء-ي]/.test(toks[k + 1] || '') && !vars.includes(toks[k + 1])) return null; if (/[ء-ي]/.test(toks[k - 1] || '') && !vars.includes(toks[k - 1])) return null; }
  return (env) => {
    let i = 0; const peek = () => toks[i];
    const factor = () => { const c = toks[i++]; if (c === '-') return -factor(); if (c === '+') return factor(); if (c === '(') { const e = expr(); if (toks[i++] !== ')') throw 0; return e; } if (vars.includes(c)) return env[c]; if (/^[\d.]+$/.test(c || '')) return parseFloat(c); throw 0; };
    const term = () => { let a = factor(); for (;;) { const c = peek(); if (c === '*') { i++; a *= factor(); } else if (c === '/') { i++; a /= factor(); } else if (c === '(' || vars.includes(c) || /^[\d.]+$/.test(c || '')) a *= factor(); else return a; } };
    const expr = () => { let a = term(); for (;;) { const c = peek(); if (c === '+') { i++; a += term(); } else if (c === '-') { i++; a -= term(); } else return a; } };
    try { const r = expr(); return i === toks.length ? r : NaN; } catch { return NaN; }
  };
}
function mEqs2(text) { // كل معادلة خطية (بمتغير س و/أو ص) في النص: [{ a, b, c }] بحيث أ س + ب ص = جـ
  const ok = /[0-9٠-٩٫.\s+\-−×÷()\\{}سص]/; const src = mfix(text); const out = [];
  for (let k = 0; k < src.length; k++) {
    if (src[k] !== '=') continue;
    let a = k; while (a > 0 && ok.test(src[a - 1])) a--; let b = k + 1; while (b < src.length && ok.test(src[b])) b++;
    const AL = /[ء-ي]/; while (a < k && 'سص'.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > k + 1 && 'سص'.includes(src[b - 1]) && AL.test(src[b] || '')) b--;
    const L = src.slice(a, k).trim(); const R = src.slice(k + 1, b).trim(); if (!L || !R) continue;
    const fl = mLinParseV(L, 'سص'); const fr = mLinParseV(R, 'سص'); if (!fl || !fr) continue;
    const f = (x, y) => fl({ س: x, ص: y }) - fr({ س: x, ص: y }); const f0 = f(0, 0); const A = f(1, 0) - f0; const B = f(0, 1) - f0;
    if (![f0, A, B].every(Number.isFinite) || Math.abs(f(1, 1) - (f0 + A + B)) > 1e-9 || Math.abs(f(2, 3) - (f0 + 2 * A + 3 * B)) > 1e-9 || (Math.abs(A) < 1e-12 && Math.abs(B) < 1e-12)) continue;
    out.push({ a: A, b: B, c: -f0 });
  }
  return out;
}
function mSolve2(e1, e2) { const d = e1.a * e2.b - e2.a * e1.b; if (Math.abs(d) < 1e-9) return null; return { x: (e1.c * e2.b - e2.c * e1.b) / d, y: (e1.a * e2.c - e2.a * e1.c) / d }; }
function mCanonEq(e) { const m = Math.abs(e.a) > 1e-12 ? e.a : e.b; const k = m < 0 ? -1 : 1; const d = Math.abs(m); return [e.a / d * k, e.b / d * k, e.c / d * k].map((z) => Math.round(z * 1e6) / 1e6).join('|'); }
function mCheckSys(it) {
  if (!['mcq', 'essay'].includes(it.kind) || it.og || it.g) return;
  const q = mfix(it.q || ''); const all = [it.q, ...(it.ex || [])].join(' ، ');
  // ١) أي فقرة فيها نظام معادلتين في سياق واقعي: يجب أن يكون الحل (س ، ص) موجبًا من أعداد صحيحة أو أنصاف
  const eqsAll = mEqs2([all, ...(it.sys || [])].join(' ، ')).filter((e) => Math.abs(e.a) > 1e-12 && Math.abs(e.b) > 1e-12);
  const eqs = []; const seen = new Set(); eqsAll.forEach((e) => { const kk = mCanonEq(e); if (!seen.has(kk)) { seen.add(kk); eqs.push(e); } });
  if (eqs.length === 2) {
    const sol = mSolve2(eqs[0], eqs[1]);
    const money = /(ريال|سعر|ثمن|تذكر|اشترى|اشترت|اشتر|تكلفة|ربح|كيلو)/.test(q + ' ' + (it.ex || []).join(' '));
    const half = (z) => Number.isFinite(z) && Math.abs(z * 2 - Math.round(z * 2)) < 1e-9;
    if (sol && money && !(half(sol.x) && half(sol.y) && sol.x > 0 && sol.y > 0)) { it.warn = true; it.why = 'حل النظام ليس أعدادًا منطقية للسياق (' + (+sol.x.toFixed(2)) + ' ، ' + (+sol.y.toFixed(2)) + ')'; it.nocorrect = true; return; }
    if (sol && it.kind === 'mcq' && (it.sys || []).length === 2) { // مسألة لفظية: يجب أن يطابق الحل أحد الخيارات (زوجًا أو قيمة)
      const vals = it.options.map((o) => gNums(o));
      const anyHit = vals.some((nn) => nn.length === 2 ? Math.abs(nn[0] - sol.x) < 1e-6 && Math.abs(nn[1] - sol.y) < 1e-6 : nn.length === 1 && (Math.abs(nn[0] - sol.x) < 1e-6 || Math.abs(nn[0] - sol.y) < 1e-6));
      if (vals.every((nn) => nn.length >= 1 && nn.length <= 2) && !anyHit && !/(خطأ|الخطوة|أي العبارات)/.test(q)) { it.warn = true; it.why = 'لا خيار يطابق حل النظام (' + (+sol.x.toFixed(2)) + ' ، ' + (+sol.y.toFixed(2)) + ')'; it.nocorrect = true; return; }
    }
    // ٢) خيارات أزواج مرتبة: خيار واحد فقط يطابق الحل
    if (sol && it.kind === 'mcq' && /(حل|الزوج|يحقق|تحقق)/.test(q)) {
      const prs = it.options.map((o) => { const n = gNums(o); return n.length === 2 ? n : null; });
      if (prs.every(Boolean)) {
        const neg = /(لا\s*(يحقق|تحقق|يمثل)|ليس(ت)?\s*حل)/.test(q);
        const hit = prs.map((pq) => Math.abs(pq[0] - sol.x) < 1e-6 && Math.abs(pq[1] - sol.y) < 1e-6);
        const hits = hit.map((h, j) => ((neg ? !h : h) ? j : -1)).filter((j) => j >= 0);
        if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = hits.length ? 'أكثر من زوج يطابق حل النظام' : 'لا زوج يطابق حل النظام'; it.nocorrect = true; return; }
      }
    }
  }
  if (it.kind === 'mcq' && !it.og && it.options.some((o, i) => it.options.some((o2, j) => j > i && mSame(o, o2)))) { it.warn = true; it.why = 'خياران متطابقان'; it.nocorrect = true; return; }
  // ٣) خيارات معادلات خطية: لا يتكافأ خياران (نفس المستقيم)، ولا يتكرر خيار
  if (it.kind === 'mcq' && it.options.length > 1) {
    const cs = it.options.map((o) => { const e = mEqs2(o); return e.length === 1 ? mCanonEq(e[0]) : null; });
    if (cs.every(Boolean) && new Set(cs).size < cs.length) { it.warn = true; it.why = 'خياران يمثلان المعادلة نفسها (متكافئان)'; it.nocorrect = true; return; }
  }
}
function mParseIneq(text) { // { v, f, op } لمتباينة خطية واحدة المتغير في النص (ف(x) > 0 أو ≥ …)، وإلا null
  const ok = new RegExp(`[0-9٠-٩٫.\\s+\\-−×÷()\\\\{}a-z${M_VAR}]`);
  const src = mfix(text); const ops = [...src.matchAll(/[<>≤≥]/g)]; if (ops.length !== 1) return null;
  const k = ops[0].index; let a = k; while (a > 0 && ok.test(src[a - 1])) a--; let b = k + 1; while (b < src.length && ok.test(src[b])) b++;
  const AL = /[ء-ي]/; while (a < k && M_VAR.includes(src[a]) && AL.test(src[a - 1] || '')) a++; while (b > k + 1 && M_VAR.includes(src[b - 1]) && AL.test(src[b] || '')) b--;
  const L = src.slice(a, k).trim(); const R = src.slice(k + 1, b).trim(); if (!L || !R) return null;
  const vs = [...new Set((L + R).match(new RegExp(`[${M_VAR}]`, 'g')) || [])]; if (vs.length !== 1) return null;
  const v = vs[0]; const fl = mLinParse(L, v); const fr = mLinParse(R, v); if (!fl || !fr) return null;
  return { v, op: src[k], f: (x) => fl(x) - fr(x) };
}
function mCheckIneq(it) { // أسئلة «أي القيم تحقق / لا تحقق المتباينة»: تُحسب كل قيمة بالتعويض ويجب أن يكون الجواب الصحيح واحدًا فقط
  if (it.kind !== 'mcq' || it.og || it.g || it.gok) return;
  const q = mfix(it.q || ''); if (!/(القيم|القيمة|العدد|الأعداد)/.test(q) || !/(تحقق|يحقق|حلًّا|حلا|تنتمي|تحققها)/.test(q)) return;
  const neg = /(لا\s*(تحقق|يحقق|تُحقق|تنتمي)|ليس(ت)?\s*حل)/.test(q);
  const iq = [it.q, ...(it.ex || [])].map(mParseIneq).find(Boolean); if (!iq) return;
  const vals = it.options.map((o) => { const t = mfix(o).replace(new RegExp(`^${iq.v}\\s*=`), ''); const f = mLinParse(t, iq.v); const n = f ? f(0) : NaN; return n; });
  if (!vals.every(Number.isFinite)) return;
  const sat = (x) => { const d = iq.f(x); return iq.op === '>' ? d > 1e-9 : iq.op === '<' ? d < -1e-9 : iq.op === '≥' ? d > -1e-9 : d < 1e-9; };
  const hits = vals.map((x, j) => ((neg ? !sat(x) : sat(x)) ? j : -1)).filter((j) => j >= 0);
  if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = hits.length ? 'أكثر من خيار يحقق صيغة السؤال' : 'لا يوجد خيار يحقق صيغة السؤال'; it.nocorrect = true; }
}
function mCompute(it) {
  mCheckIneq(it);
  mCheckSys(it);
  if (it.nocorrect) return;
  if (it.gok || !['mcq', 'essay'].includes(it.kind) || it.og || it.g) return;
  if (!/المعادلة|تجعل|حل /.test(it.q || '')) return;
  const sol = [...(it.ex || []), it.q].map(mSolveLin).find(Boolean); if (!sol) return;
  if (it.kind === 'mcq') {
    const hits = it.options.map((o, j) => (Math.abs(mNumOf(o, sol.v) - sol.x) < 1e-6 ? j : -1)).filter((j) => j >= 0);
    if (hits.length === 1) { it.ans = hits[0]; it.gok = true; it.warn = false; it.why = ''; } else if (!hits.length && it.options.every((o) => Number.isFinite(mNumOf(o, sol.v)))) { it.warn = true; it.why = 'لا يوجد خيار يساوي حل المعادلة'; it.nocorrect = true; }
    return;
  }
  const a = mNumOf(it.answer, sol.v);
  if (Number.isFinite(a)) { if (Math.abs(a - sol.x) < 1e-6) { it.gok = true; it.warn = false; it.why = ''; } else { it.warn = true; it.why = 'الناتج لا يطابق حل المعادلة'; it.nocorrect = true; } }
}
// هدف بديل من الدرس نفسه وبالمستوى نفسه (أو من درس آخر في الفصل) لفقرة تعثّر توليدها
function mAltObj(it, p) {
  const s = MATH_SPECS[mspecKey(p)]; const c = s && s.chapters.find((x) => x.n === it.ch); if (!c) return it;
  const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[it.lv]; const pool = [];
  c.lessons.forEach((L, li) => (L[key] || []).forEach((o) => { if (o !== it.obj) pool.push({ li, o }); }));
  const pk = shuffle(pool.filter((x) => x.li === it.li))[0] || shuffle(pool)[0]; if (!pk) return it;
  const L = c.lessons[pk.li] || {}; return { ...it, li: pk.li, lesson: L.name || it.lesson, page: L.p || 0, ref: L.nt || '', obj: pk.o };
}
async function mathReview(list, p) {
  list.forEach(mCompute);
  const ask = async (idx) => {
    if (!idx.length) return [];
    const parts = []; for (let i = 0; i < idx.length; i += 12) parts.push(idx.slice(i, i + 12));
    // الدفعات تُراجَع معاً (لا واحدة بعد الأخرى): النتيجة نفسها بوقت أقل
    const rs = await Promise.all(parts.map(async (part) => {
      const out = [];
      try {
        const r = await mathCall('math_review', part.map((k) => mspecOut(list[k])), { review: part.map((k) => mReviewLine(list[k])), grade: (mspecOf(p) || {}).grade }, p);
        part.forEach((k, j) => { const v = (r.items || [])[j] || { ok: true }; if (list[k].kind === 'mcq' && typeof v.n === 'number' && v.n !== 1) { v.ok = false; v.why = v.why || ('عدد الخيارات الصحيحة = ' + v.n); v.fix = ''; } out.push({ k, v }); });
      } catch { part.forEach((k) => out.push({ k, v: { ok: true, skip: true } })); }
      return out;
    }));
    return rs.flat();
  };
  const fixWith = (it, fix) => {
    if (!fix) return false;
    if (it.kind === 'mcq') { const j = it.og ? MLET.indexOf(fix.replace(/[)\s]/g, '')) : it.options.findIndex((o) => mSame(o, fix)); if (j >= 0) { it.ans = j; it.fixed = true; return true; } }
    if (it.kind === 'tf' && /^(true|false|صح|خطأ)$/i.test(fix)) { it.ans = /true|صح/i.test(fix); it.fixed = true; return true; }
    if (it.kind === 'fill') { it.answer = fix; it.fixed = true; return true; }
    return false;
  };
  // المراجِع الثاني، ثم حَكَم ثالث مستقل لكل فقرة يرفضها: تُقبل الفقرة إن وافقها الحَكَم (اثنان من ثلاثة)،
  // وإن رفضاها معاً تُصحَّح إجابتها بما اتفقا عليه، وإلا تُعاد كتابتها
  const verdict = async (idx) => {
    const bad = []; idx = idx.filter((k) => !list[k].gok || list[k].nocorrect);
    idx.filter((k) => list[k].nocorrect).forEach((k) => bad.push({ k, why: list[k].why }));
    const r1 = (await ask(idx.filter((k) => !list[k].gok && !list[k].nocorrect))).filter(({ v }) => !v.ok && !v.skip);
    if (!r1.length) return bad;
    const r2 = new Map((await ask(r1.map(({ k }) => k))).map(({ k, v }) => [k, v]));
    r1.forEach(({ k, v }) => {
      const w = r2.get(k) || { ok: true }; if (w.ok || w.skip) return;
      const f1 = mfix(v.fix); const f2 = mfix(w.fix); const f = f1 && f2 ? (mSame(f1, f2) ? f1 : '') : f1 || f2;
      if (fixWith(list[k], f)) return;
      bad.push({ k, why: mfix(w.why || v.why) });
    });
    return bad;
  };
  let bad = await verdict(list.map((_, i) => i));
  const t0 = Date.now();
  for (let round = 0; round < 4 && bad.length && Date.now() - t0 < 60000; round++) { // يُعاد ما رُفض فوراً، ومن الجولة الثانية بهدف بديل من الدرس نفسه
    const base = bad.map(({ k, why }) => ({ ...(round >= 1 ? mAltObj(list[k], p) : list[k]), angle: why ? 'تنبيه: النسخة السابقة رُفضت لأن ' + why + ' — أصلح ذلك (حلول وأعداد صحيحة ومنطقية، وخيار صحيح واحد فقط)' : (list[k].angle || '') }));
    try {
      const r = await mathCall('math', base.map(mspecOut), { avoid: [...bad.map(({ k }) => mText(list[k].q || list[k].s || list[k].a)), ...list.filter((x) => x.kind === 'match').map((x) => mText(x.a + ' ← ' + x.b))] }, p);
      const keep = [];
      bad.forEach(({ k }, j) => {
        const old = base[j]; const it = mNorm((r.items || [])[j], { ...old, warn: false, gok: false, nocorrect: false });
        if (it.warn) { keep.push(bad[j]); return; }
        list[k] = { ...it, ci: old.ci, li: old.li, page: old.page }; mCompute(list[k]);
      });
      bad = [...keep, ...(await verdict(bad.filter((b) => !keep.includes(b)).map(({ k }) => k)))];
    } catch { break; }
  }
  bad.forEach(({ k, why }) => { list[k].warn = true; list[k].why = 'راجِع هذه الفقرة: ' + (why || 'لم تجتز المراجعة'); });
  list.forEach((x) => { delete x.nocorrect; });
  return list;
}
async function mathRun(ex, bp, avoid, onProg) {
  const p = ex.meta; const st = { mcq: '', mt: '', tf: '', essay: '', review: '' }; onProg && onProg(st);
  ['mcq', 'tf', 'essay'].forEach((k) => divAssign(bp[k] || [], 'math', p));
  { const tfs = bp.tf || []; const w = shuffle(tfs.map((_, i) => (i % 2 === 0 ? 'true' : 'false'))); tfs.forEach((x, i) => { if (!x.want) x.want = w[i]; }); } // نصف العبارات صحيح ونصفها خاطئ بالضبط (تحدده الأداة لا النموذج)
  const av = (k) => ({ avoid: [...((avoid && avoid[k]) || []), ...mRecent(p)].slice(0, 90) });
  const gen = async (kind, specs) => {
    const out = []; const chunks = []; for (let i = 0; i < specs.length; i += 10) chunks.push(specs.slice(i, i + 10));
    const rs = await Promise.all(chunks.map(async (c) => { for (let a = 0; a < 2; a++) { try { return await mathCall('math', c.map(mspecOut), av(kind), p); } catch (e) { if (a) throw e; } } }));
    rs.forEach((r, ci) => chunks[ci].forEach((s, j) => out.push(mNorm((r.items || [])[j], s))));
    // فقرات ناقصة (بلا إجابة أو بلا رسم…) تُعاد فوراً بطلب جديد، حتى مرتين
    for (let round = 0; round < 2; round++) {
      const miss = out.map((it, i) => (it.warn && it.kind !== 'calc' ? i : -1)).filter((i) => i >= 0);
      if (!miss.length) break;
      try {
        const r = await mathCall('math', miss.map((i) => mspecOut(specs[i])), av(kind), p);
        miss.forEach((i, j) => { const it = mNorm((r.items || [])[j], specs[i]); if (!it.warn) out[i] = it; });
      } catch { break; }
    }
    return out;
  };
  const errors = [];
  await Promise.all(['mcq', 'tf', 'essay', ...((bp.mt || []).length ? ['mt'] : [])].map(async (k) => {
    try {
      if (k === 'essay' && isPrimP(p)) { // «أكمل» والمسألة اللفظية بالذكاء الاصطناعي، والجمع والطرح الرأسي تولّده الأداة
        const ai = bp.essay.filter((x) => x.kind !== 'calc'); const got = ai.length ? await gen(k, ai) : [];
        ex[k] = primFillCalc(bp.essay.map((x) => (x.kind === 'calc' ? { ...x } : got.shift())), p);
      } else ex[k] = await gen(k, bp[k]);
      st[k] = 'ok';
    } catch (e) { st[k] = 'err'; errors.push(e.message); ex[k] = []; }
    onProg && onProg(st);
    // المراجعة تبدأ لكل قسم فور اكتمال توليده (دون انتظار بقية الأقسام)
    if (ex[k].length) { st.review = 'rev'; onProg && onProg(st); try { await mathReview(ex[k], p); } catch (e) { console.error(e); } }
  }));
  st.review = 'rev'; onProg && onProg(st);
  const all = [...ex.mcq, ...ex.tf, ...ex.essay, ...(ex.mt || [])];
  if (all.length) {
    ex.mcq = all.filter((x) => x.kind === 'mcq'); ex.tf = all.filter((x) => x.kind === 'tf'); ex.mt = all.filter((x) => x.kind === 'match'); ex.essay = all.filter((x) => x.kind !== 'mcq' && x.kind !== 'tf' && x.kind !== 'match');
  }
  ex.mperm = null; mMatchPerm(ex);
  mBalance(ex.mcq);
  st.review = 'ok'; onProg && onProg(st);
  return errors;
}
function mathSub(p, chs) { const s = mspecOf(p); return `رياضيات · ${s ? s.grade : ''} · الفصل ${p.term === '2' ? 'الثاني' : 'الأول'} · ${ARD(chs.length)} فصول (${chs.map((c) => ARD(c.n)).join('، ')})`; }
async function mathGenerate() {
  const p = prefs(); const chs = selectedChapters();
  if (!mspecOf(p)) { toast('لا يتوفر جدول مواصفات لهذا الصف والفصل'); return; }
  if (!chs.length) { toast('اختر فصلاً واحداً على الأقل'); return; }
  if (!mcOk(p)) { toast('مجموع الدرجات ' + ARD(mcSum()) + ' وليس ' + ARD(MC_TOT[mcKey(p)]) + ': عدّل أعداد الفقرات أولاً.', 5000); return; }
  savePrefs();
  await divLoad('m:' + mspecKey(p), ((lsGet(MHIST_KEY) || {})[mspecKey(p)] || []));
  const bp = mathBlueprint(chs, p);
  const ex = { v: 1, subj: 'math', meta: { ...p, tmpl: 'math', chs: chs.map((c) => c.n), form: 'A' }, mcq: [], tf: [], essay: [], mt: [], bp };
  $('genBtn').disabled = true;
  const letters = p.forms && p.forms.length ? p.forms : ['A'];
  GV.letters = letters; gvOpen(letters.length > 1 ? letters.map((l) => FORM_LABEL[l]) : [null], mathSub(p, chs), mSecsOf(p));
  await mathRun(ex, bp, null, (st) => gvProg(0, st));
  FORMS = [ex]; CUR = 0; EXAM = ex;
  saveDraft(); renderEditor(); formsUI(); showStep(2);
  for (let i = 1; i < letters.length; i++) await mathGenerateForm(letters[i], true, i);
  FORMS.forEach(mHistPush);
  $('genBtn').disabled = false;
  gvFinish();
}
async function mathGenerateForm(letter, auto, gi = 0) {
  if (isArF(FORMS[0])) return arGenerateForm(letter, auto, gi);
  if (isScF(FORMS[0])) return scGenerateForm(letter, auto, gi);
  const A = FORMS.find((f) => fLetter(f) === 'A') || FORMS[0]; if (!A) return;
  const cur = FORMS.find((f) => fLetter(f) === letter);
  if (!auto && cur && !confirm(`سيُستبدل «${FORM_LABEL[letter]}» الحالي بأسئلة جديدة. متابعة؟`)) return;
  const others = FORMS.filter((f) => fLetter(f) !== letter);
  const p = { ...A.meta, form: letter }; const s = MATH_SPECS[mspecKey(p)];
  await divLoad('m:' + mspecKey(p));
  const chs = s.chapters.filter((c) => p.chs.includes(c.n));
  const bp = mathBlueprint(chs, p);
  const avoid = { mcq: others.flatMap((F) => F.mcq.map((x) => mText(x.q))), tf: others.flatMap((F) => F.tf.map((x) => mText(x.s))), essay: others.flatMap((F) => F.essay.map((x) => mText((x.q || '') + ' ' + (x.ex || []).join(' ')))), mt: others.flatMap((F) => (F.mt || []).map((x) => mText(x.a + ' ← ' + x.b))) };
  const ex = { v: 1, subj: 'math', meta: p, mcq: [], tf: [], essay: [], mt: [], bp };
  const btn = $('altBtn'); btn.disabled = true;
  if (!auto) { GV.letters = [letter]; gvOpen([FORM_LABEL[letter]], mathSub(p, chs), mSecsOf(p)); }
  await mathRun(ex, bp, avoid, (st) => gvProg(auto ? gi : 0, st));
  btn.disabled = false;
  FORMS = [...others, ex]; sortForms();
  setForm(auto ? 0 : FORMS.indexOf(ex));
  if (!auto) { mHistPush(ex); gvFinish(); }
}
const mathGenerateAlt = (auto) => mathGenerateForm('B', auto, 1);
// تنويع: فقرات آخر الاختبارات لنفس الصف والفصل لا تتكرر
const MHIST_KEY = 'enjaz_math_hist_v1';
function mHistPush(f) {
  if (isArF(f) || isScF(f)) return;
  if (!isMathF(f)) return; divRecord([...f.mcq, ...f.tf, ...f.essay], (x) => mText(x.q || x.s || x.a)); const k = mspecKey(f.meta); const h = lsGet(MHIST_KEY) || {};
  h[k] = [...f.mcq.map((x) => mText(x.q)), ...f.tf.map((x) => mText(x.s)), ...f.essay.map((x) => mText(x.q))].concat(h[k] || []).slice(0, 60);
  lsSet(MHIST_KEY, h);
}
const mRecent = (p) => divStems(60);
async function mathRegen(section, idx) {
  if (isArF(EXAM)) return arRegen(section, idx);
  if (isScF(EXAM)) return scRegen(section, idx);
  const p = EXAM.meta; const host = idx != null ? document.querySelector(`.it[data-sec="${section}"][data-i="${idx}"]`) : $('sec-' + section);
  rgBusy(host);
  try {
    const list = EXAM[section]; let ids = idx != null ? [idx] : list.map((_, i) => i);
    if (section === 'essay' && isPrimP(p)) { // الجمع والطرح الرأسي: أعداد جديدة من الأداة
      const used = new Set(list.filter((x, i) => x.kind === 'calc' && !ids.includes(i)).map((x) => x.a + x.op + x.b));
      ids.filter((i) => list[i].kind === 'calc').forEach((i) => { list[i] = primCalc(list[i], p, used); });
      ids = ids.filter((i) => list[i].kind !== 'calc'); if (!ids.length) { saveDraft(); renderEditor(); return; }
    }
    divAssign(ids.map((i) => list[i]), 'math', p, true);
    const specs = ids.map((i) => mspecOut(list[i]));
    const r = await mathCall('math', specs, { avoid: [...ids.map((i) => mText(list[i].q || list[i].s || list[i].a)), ...(section === 'mt' ? list.filter((_, j) => !ids.includes(j)).map((x) => mText(x.a + ' ← ' + x.b)) : []), ...mRecent(p)] }, p);
    const fresh = ids.map((i, j) => ({ ...mNorm((r.items || [])[j], { ...list[i] }), ci: list[i].ci, li: list[i].li, page: list[i].page }));
    await mathReview(fresh, p);
    ids.forEach((i, j) => { list[i] = fresh[j]; });
    if (section === 'mcq' && idx == null) mBalance(list);
    if (section === 'mt' && idx == null) { EXAM.mperm = null; mMatchPerm(EXAM); }
    patApply(EXAM, true); saveDraft(); renderEditor();
  } catch (e) { toast(e.message); host?.classList.remove('busy'); }
}

function rgBusy(host) {
  if (host) host.classList.add('busy');
  if (document.getElementById('rgTop')) return;
  const d = document.createElement('div'); d.id = 'rgTop'; d.innerHTML = 'جارٍ تغيير السؤال… قد يستغرق بضع ثوانٍ<i></i>'; document.body.appendChild(d);
  const t = setInterval(() => { if (!document.querySelector('.busy')) { clearInterval(t); d.remove(); } }, 300);
}
// ===== حذف سؤال / إضافة سؤال + تنبيه المجموع (الرياضيات والعلوم ولغتي) =====
function qListOf(sec) {
  if (EXAM && !isMathF(EXAM) && !isPEnF(EXAM) && ['grammar', 'vocab', 'spelling'].includes(sec) && Array.isArray(EXAM[sec])) return { arr: EXAM[sec], pt: null, eng: true };
  if (!EXAM || !isMathF(EXAM)) return null;
  if (isArF(EXAM) || isScF(EXAM)) { const m = /^q(\d+)p(\d+)$/.exec(sec); if (!m) return null; const pt = (isArF(EXAM) ? EXAM.ar : EXAM.sc).Q[+m[1]]?.parts[+m[2]]; return pt && pt.kind !== 'diag' ? { arr: pt.items, pt } : null; }
  return Array.isArray(EXAM[sec]) ? { arr: EXAM[sec], pt: null } : null;
}
const qCanEdit = (sec) => { try { return !!qListOf(sec); } catch { return false; } };
const qAllItems = (f) => (isArF(f) || isScF(f)) ? (isArF(f) ? f.ar : f.sc).Q.flatMap((q) => q.parts.flatMap((pt) => pt.items)) : [...f.mcq, ...(f.mt || []), ...f.tf, ...f.essay];
const qSum = (f) => Math.round(qAllItems(f).reduce((a, x) => a + (+x.mk || 0), 0) * 100) / 100;
const qFmt = (n) => ARD(String(n).replace('.', '٫'));
const Q_KN = { mcq: 'اختيار من متعدد', do: 'افعل كما هو مطلوب', match: 'توصيل', picture: 'صورة وكلمة', odd: 'الكلمة المختلفة' };
const Q_EN = { grammar: 'القواعد', vocab: 'المفردات', spelling: 'الإملاء' };
function qKindPick(sec, kinds) {
  return new Promise((res) => {
    const o = document.getElementById('qKind'); if (o) o.remove();
    const d = document.createElement('div'); d.id = 'qKind'; d.className = 'row'; d.style.cssText = 'gap:6px;margin:8px 0;flex-wrap:wrap;align-items:center';
    d.innerHTML = '<span class="muted">نوع السؤال المُضاف:</span>' + kinds.map((k) => `<button class="btn sec sm" type="button" data-k="${k}">${Q_KN[k] || k}</button>`).join('') + '<button class="btn sec sm" type="button" data-k="">إلغاء</button>';
    const h = document.querySelector('#sec-' + sec + ' h2'); if (!h) return res(null); h.after(d);
    d.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; d.remove(); res(b.dataset.k || null); };
  });
}
function qTotBannerEn() {
  const cnt = { grammar: EXAM.grammar.length, vocab: EXAM.vocab.length, spelling: EXAM.spelling.length };
  if (!EXAM.cnt0) EXAM.cnt0 = cnt;
  const old = document.getElementById('qTot'); if (old) old.remove();
  const ch = Object.keys(Q_EN).filter((k) => cnt[k] !== EXAM.cnt0[k]); if (!ch.length) return;
  const d = document.createElement('div'); d.id = 'qTot'; d.className = 'mcsum no'; d.style.cssText = 'margin-bottom:10px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  d.innerHTML = `<span><i class="fas fa-triangle-exclamation"></i> تغيّر عدد الأسئلة: ${ch.map((k) => `${Q_EN[k]} ${qFmt(cnt[k])} بدل ${qFmt(EXAM.cnt0[k])}`).join('، ')}. درجات الأقسام المطبوعة ثابتة، فقد لا يطابق مجموع الدرجات ما هو مطلوب. تأكد أن ذلك مقصود.</span><button class="btn sec sm" id="qTotOk" type="button">اعتبر هذا العدد صحيحًا</button>`;
  $('edBody').prepend(d); $('qTotOk').onclick = () => { EXAM.cnt0 = cnt; saveDraft(); renderEditor(); };
}
function qTotBanner() {
  if (EXAM && !isMathF(EXAM) && !isPEnF(EXAM) && EXAM.grammar) return qTotBannerEn();
  if (!EXAM || !isMathF(EXAM)) return;
  const cur = qSum(EXAM); if (EXAM.tot0 == null) EXAM.tot0 = cur;
  const old = document.getElementById('qTot'); if (old) old.remove();
  const d0 = Math.round((cur - EXAM.tot0) * 100) / 100; if (!d0) return;
  const d = document.createElement('div'); d.id = 'qTot'; d.className = 'mcsum no'; d.style.cssText = 'margin-bottom:10px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  d.innerHTML = `<span><i class="fas fa-triangle-exclamation"></i> مجموع الدرجات الآن ${qFmt(cur)} بدل ${qFmt(EXAM.tot0)} (${d0 > 0 ? 'زاد' : 'نقص'} ${qFmt(Math.abs(d0))}). يمكنك المتابعة، لكن تأكد أن ذلك مقصود.</span><button class="btn sec sm" id="qTotOk" type="button">اعتبر هذا المجموع صحيحًا</button>`;
  $('edBody').prepend(d); $('qTotOk').onclick = () => { EXAM.tot0 = cur; saveDraft(); d.remove(); };
}
function qFix(sec, L) {
  if (L.pt) { if (L.pt.kind === 'match') L.pt.perm = scPerm(L.arr.length); if (L.pt.kind === 'term') L.pt.bank = shuffle(L.arr.map((x) => x.answer).filter(Boolean)); }
  else if (sec === 'mt') { EXAM.mperm = null; mMatchPerm(EXAM); }
}
function qDel(sec, i) {
  const L = qListOf(sec); if (!L || !L.arr[i]) return;
  if (L.arr.length < 2) { toast('لا يمكن حذف آخر سؤال في القسم — استبدله بزر ↻ أو أضف سؤالًا أولًا.', 4500); return; }
  if (!confirm('حذف هذا السؤال؟ سيتغيّر مجموع الدرجات.')) return;
  L.arr.splice(i, 1); qFix(sec, L); patApply(EXAM, true); saveDraft(); renderEditor();
}
async function qAdd(sec) {
  const L = qListOf(sec); if (!L || !L.arr.length) return;
  let src = L.arr.length - 1;
  if (L.eng && sec !== 'spelling') { const kinds = [...new Set(L.arr.map((x) => x.kind))]; if (kinds.length > 1) { const k = await qKindPick(sec, kinds); if (!k) return; src = L.arr.map((x) => x.kind).lastIndexOf(k); } }
  const c = JSON.parse(JSON.stringify(L.arr[src])); c.warn = false; c.why = ''; delete c.pic; delete c.picName; delete c.gok;
  if (c.kind === 'picture') { c.img = ''; c.lib = false; }
  const before = JSON.stringify(c); const at = L.eng ? src + 1 : L.arr.length; L.arr.splice(at, 0, c); qFix(sec, L);
  renderEditor(); // يظهر السؤال الجديد فوراً مع شريط التقدّم
  await regen(sec, at);
  const L2 = qListOf(sec);
  if (L2 && L2.arr[at] && JSON.stringify(L2.arr[at]) === before) { L2.arr.splice(at, 1); qFix(sec, L2); saveDraft(); renderEditor(); toast('تعذّر توليد السؤال الجديد، لم يُضَف.', 4500); }
}

// ----- التحرير -----
function mathEditor() {
  const tg = (it) => `<span class="tag" title="${esc(it.obj)}"><b>ف${ARD(it.ch)}</b> · ${esc(it.lesson)} · ${MLVN[it.lv]}${it.mk > 1 ? ` · ${ARD(it.mk)} درجات` : ''}${it.why ? `<em class="why">${esc(it.why)}</em>` : ''}</span>`;
  const ar = (path, val, ph = '') => `<input type="text" dir="rtl" data-p="${path}" value="${esc(val)}" placeholder="${esc(ph)}">`;
  const pvw = (s) => `<div class="mpv">${mHTML(s)}</div>`;
  let h = `<div class="hint" style="margin-bottom:10px">اكتب الكسر هكذا: <bdi dir="ltr">\\frac{١}{٢}</bdi> ، والأس: <bdi dir="ltr">س^٢</bdi> ، والعدد السالب: <bdi dir="ltr">-٥</bdi> — وتظهر المعاينة تحت كل حقل.</div>`;
  let s1 = '';
  EXAM.mcq.forEach((it, i) => {
    const gj = (path, g, lab) => `<div><div class="gpv">${gSVG(g, { w: gWide(g) ? 240 : 150 })}</div>${lab ? `<b>${lab}</b>` : ''}<details><summary class="muted">تعديل الرسم</summary><textarea dir="ltr" rows="4" data-gjson="${path}" style="width:220px;font:11px monospace">${esc(JSON.stringify(g))}</textarea></details></div>`;
    s1 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="mcq" data-i="${i}"><div class="it-h">${tg(it)}${it.gok ? '<span class="tag" style="color:var(--acc)">✓ الإجابة محسوبة من الرسم</span>' : ''}${rbtn('mcq', i)}</div><div class="row" style="gap:6px;align-items:flex-start"><b>${ARD(i + 1)}/</b><div style="flex:1">${ar(`mcq.${i}.q`, it.q)}${pvw(it.q)}</div></div>
      ${it.g ? `<div class="mgp">${gj(`mcq.${i}.g`, it.g)}</div>` : ''}${it.og ? `<div class="mgp">${it.og.map((g, j) => gj(`mcq.${i}.og.${j}`, g, MLET[j] + ')')).join('')}</div>` : ''}
      <div class="opts">${it.options.map((o, j) => `<label class="opt${it.ans === j ? ' ok' : ''}"><input type="radio" name="mq${i}" data-ans="mcq.${i}" value="${j}"${it.ans === j ? ' checked' : ''} title="الإجابة الصحيحة"><span class="muted">${MLET[j]})</span><input type="text" dir="rtl" data-p="mcq.${i}.options.${j}" value="${esc(o)}"></label>`).join('')}</div></div>`;
  });
  h += secCard('mcq', 'السؤال الأول — اختر الإجابة الصحيحة', ARD(EXAM.mcq.length), s1 || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
  if ((EXAM.mt || []).length) {
    let sm = '';
    EXAM.mt.forEach((it, i) => {
      sm += `<div class="it${it.warn ? ' warn' : ''}" data-sec="mt" data-i="${i}"><div class="it-h">${tg(it)}<span class="tag">الإجابة: ${mMatchLet(EXAM, i)}</span>${rbtn('mt', i)}</div><div class="row" style="gap:8px;align-items:flex-start"><b>${ARD(i + 1)}-</b><label class="f" style="flex:1">العمود (أ)${ar(`mt.${i}.a`, it.a)}${pvw(it.a)}</label><label class="f" style="flex:1">ما يناسبه في العمود (ب)${ar(`mt.${i}.b`, it.b)}${pvw(it.b)}</label></div></div>`;
    });
    h += secCard('mt', mQName(EXAM, 'mt') + ' — التوصيل', ARD(EXAM.mt.length), sm);
  }
  let s2 = '';
  EXAM.tf.forEach((it, i) => {
    s2 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="tf" data-i="${i}"><div class="it-h">${tg(it)}${rbtn('tf', i)}</div><div class="row" style="gap:6px;align-items:flex-start"><b>${ARD(i + 1)}-</b><div style="flex:1">${ar(`tf.${i}.s`, it.s)}${pvw(it.s)}</div>
      <div class="seg tfseg" data-mtf="${i}"><button data-v="1"${it.ans ? ' class="on"' : ''}>✓ صح</button><button data-v="0"${!it.ans ? ' class="on"' : ''}>✗ خطأ</button></div></div>
      ${it.ans ? '' : `<label class="f" style="margin-top:6px">التصويب (يظهر في نموذج الإجابة)${ar(`tf.${i}.fix`, it.fix)}</label>`}</div>`;
  });
  if (EXAM.tf.length || !EXAM.bp || !EXAM.bp.custom) h += secCard('tf', mQName(EXAM, 'tf') + ' — صح أم خطأ', ARD(EXAM.tf.length), s2 || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
  let s3 = '';
  EXAM.essay.forEach((it, i) => {
    if (it.kind === 'fill') { s3 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}${rbtn('essay', i)}</div><label class="f">أكمل (الفراغ = ..........)${ar(`essay.${i}.q`, it.q)}${pvw(it.q)}</label><label class="f" style="margin-top:6px">الإجابة${ar(`essay.${i}.answer`, it.answer)}</label></div>`; return; }
    if (it.kind === 'calc') { s3 += `<div class="it" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}<span class="tag" style="color:var(--acc)">✓ الإجابة محسوبة</span>${rbtn('essay', i)}</div><div class="row" style="gap:8px;align-items:center;direction:ltr;justify-content:flex-end"><input type="number" min="0" style="width:80px" data-calc="${i}.a" value="${it.a}"> <b>${it.op === '+' ? '+' : '−'}</b> <input type="number" min="0" style="width:80px" data-calc="${i}.b" value="${it.b}"> <b>= ${ARD(it.answer)}</b></div></div>`; return; }
    if (it.kind === 'word') { s3 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}${it.gok ? '<span class="tag" style="color:var(--acc)">✓ الإجابة محسوبة</span>' : ''}${rbtn('essay', i)}</div><label class="f">نص المسألة${ar(`essay.${i}.q`, it.q)}</label><div class="row" style="gap:8px;align-items:center;margin-top:6px;direction:ltr;justify-content:flex-end"><input type="number" min="0" style="width:80px" data-calc="${i}.a" value="${it.a}"> <select data-calc="${i}.op"><option value="+"${it.op === '+' ? ' selected' : ''}>+</option><option value="-"${it.op === '-' ? ' selected' : ''}>−</option></select> <input type="number" min="0" style="width:80px" data-calc="${i}.b" value="${it.b}"> <b>= ${ARD(it.answer ?? '')}</b></div></div>`; return; }
    s3 += `<div class="it${it.warn ? ' warn' : ''}" data-sec="essay" data-i="${i}"><div class="it-h">${tg(it)}${rbtn('essay', i)}</div>
      <label class="f">( ${MLET[i] || ARD(i + 1)} ) نص السؤال${ar(`essay.${i}.q`, it.q)}</label>
      ${it.ex.map((x, j) => `<label class="f" style="margin-top:6px">السطر الرياضي ${ARD(j + 1)}${ar(`essay.${i}.ex.${j}`, x)}${pvw(x)}</label>`).join('')}
      <div class="sub" style="margin-top:8px">خطوات الحل (نموذج الإجابة)</div>
      ${it.steps.map((x, j) => `<div class="row" style="gap:6px;margin-top:4px"><div style="flex:1">${ar(`essay.${i}.steps.${j}.t`, x.t)}</div><input type="number" step="0.5" min="0" style="width:74px" data-num="essay.${i}.steps.${j}.mk" value="${x.mk}"></div>`).join('')}
      <label class="switch" style="margin-top:8px"><input type="checkbox" data-nl="${i}"${it.nl ? ' checked' : ''}><span class="tg"></span><span>إضافة خط أعداد للتمثيل</span></label></div>`;
  });
  if (EXAM.essay.length || !EXAM.bp || !EXAM.bp.custom) h += secCard('essay', isPrimF(EXAM) ? 'أكمل · الجمع والطرح · المسألة اللفظية' : mQName(EXAM, 'essay') + ' — أسئلة مقالية', ARD(EXAM.essay.reduce((a, x) => a + x.mk, 0)), s3 || '<div class="muted">لم يُولَّد — اضغط «↻ القسم».</div>');
  $('edBody').innerHTML = h;
  mathCoverage();
}
function mathCoverage() {
  if (isArF(EXAM)) return arCoverage();
  if (isScF(EXAM)) return scCoverage();
  const f = EXAM; const s = MATH_SPECS[mspecKey(f.meta)]; const chs = s ? s.chapters.filter((c) => f.meta.chs.includes(c.n)) : [];
  const all = [...f.mcq, ...f.tf, ...f.essay, ...(f.mt || [])]; const act = {};
  all.forEach((it) => { const k = it.ch + it.lv; act[k] = (act[k] || 0) + it.mk; });
  const req = {}; (f.bp && f.bp.cells || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const warn = all.filter((x) => x.warn).length;
  let h = `<h2>جدول المواصفات <span class="muted" style="font-size:12px">المطلوب ← المحقق</span></h2><table class="cov"><tr><th>الفصل</th>${MLV.map((l) => `<th>${MLVN[l]}</th>`).join('')}<th>المجموع</th></tr>`;
  chs.forEach((c) => {
    const tr = MLV.reduce((a, l) => a + (req[c.n + l] || 0), 0); const ta = MLV.reduce((a, l) => a + (act[c.n + l] || 0), 0);
    h += `<tr><td title="${esc(c.title)}">ف${ARD(c.n)}</td>${MLV.map((l) => `<td>${ARD((req[c.n + l] || 0).toFixed(1)).replace('.', '٫')} ← <b>${ARD(act[c.n + l] || 0)}</b></td>`).join('')}<td>${ARD(tr.toFixed(1)).replace('.', '٫')} ← <b>${ARD(ta)}</b></td></tr>`;
  });
  h += `</table><div class="muted" style="margin-top:8px">المجموع: <b>${ARD(all.reduce((a, x) => a + x.mk, 0))}</b> درجة · ${ARD(all.length)} فقرة${warn ? ` · <span style="color:var(--pen)">${ARD(warn)} للمراجعة</span>` : ''}</div>`;
  $('coverage').innerHTML = h;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-mtf] button'); if (!b || !EXAM || !isMathF(EXAM)) return;
  const i = +b.parentElement.dataset.mtf; EXAM.tf[i].ans = b.dataset.v === '1'; EXAM.tf[i].warn = false; saveDraft(); renderEditor();
});
document.addEventListener('change', (e) => {
  const el = e.target; if (!EXAM || !isMathF(EXAM)) return;
  if (el.dataset.calc) { // تعديل أعداد الجمع والطرح أو المسألة: يُعاد حساب الناتج
    const [i, f] = el.dataset.calc.split('.'); const it = EXAM.essay[+i]; it[f] = f === 'op' ? el.value : Math.max(0, Math.round(+el.value || 0));
    if (it.kind === 'calc') { if (it.op === '-' && it.b > it.a) [it.a, it.b] = [it.b, it.a]; it.answer = it.op === '+' ? it.a + it.b : it.a - it.b; } else EXAM.essay[+i] = primWordFix(it);
    saveDraft(); renderEditor(); return;
  }
  if (el.dataset.num) { setPath(el.dataset.num, Math.max(0, +el.value || 0)); saveDraft(); }
  if (el.dataset.nl != null) { EXAM.essay[+el.dataset.nl].nl = el.checked; saveDraft(); }
});
document.addEventListener('input', (e) => { // تعديل وصف الرسم يدوياً: يُرسم فوراً ويُعاد التحقق من الإجابة
  const el = e.target; if (!EXAM || !isMathF(EXAM) || !el.dataset.gjson) return;
  let g = null; try { g = gClean(JSON.parse(el.value)); } catch {}
  el.style.borderColor = g ? '' : '#d1342b'; if (!g) return;
  setPath(el.dataset.gjson, g); const box = el.closest('details').parentElement.querySelector('.gpv'); if (box) box.innerHTML = gSVG(g, { w: gWide(g) ? 240 : 150 });
  const it = EXAM.mcq[+el.dataset.gjson.split('.')[1]]; if (it) { gApplyVerify(it); }
  clearTimeout(document._sv); document._sv = setTimeout(() => { saveDraft(); mathCoverage(); }, 500);
});
document.addEventListener('input', (e) => { // معاينة فورية للنص الرياضي تحت الحقل
  const el = e.target; if (!EXAM || !isMathF(EXAM) || !el.dataset.p) return;
  const pv = el.nextElementSibling; if (pv && pv.classList.contains('mpv')) pv.innerHTML = mHTML(el.value);
});

// ----- الورقة -----
const hasAr = (s) => /[؀-ۿ]/.test(s || '') && !/[A-Za-z]/.test(s || ''); // عربي خالص (لا كلمة إنجليزية في ورقة عربية)
const mDir = (m) => dirPhrase(dirCity(m.directorate), 'math') || 'إدارة التعليم في ..................';
function mathHeaderHTML(m, ka) {
  if (coverAny()) return ka ? '<div class="mkey">نموذج الإجابة</div>' : coverHTML();
  const s = MATH_SPECS[mspecKey(m)] || {}; const yr = ARD(String(m.year || '').trim());
  const tm = perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان ونصف';
  return `${ka ? '<div class="mkey">نموذج الإجابة</div>' : ''}<table class="mh"><tr>
  <td style="width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>${esc(mDir(m))}<br>${hasAr(m.school) ? esc(m.school) : 'مدرسة ..................'}</td>
  <td class="c" style="width:28%"><img src="${LOGO}" alt="" style="height:58px"></td>
  <td style="width:36%">الصف : ${esc(s.grade || '')}<br>المادة : رياضيات<br>الزمن : ${esc(tm)}<br>التاريخ : &nbsp;&nbsp; / &nbsp;&nbsp; / ${yr}هـ</td></tr>
  <tr><td colspan="3" class="c">${perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهائي الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`}</td></tr></table>
  ${perOf(m) ? perStuHTML(m) : `<table class="mh mg"><tr><td class="c">الدرجة رقمًا</td><td class="c">${ARD(perTot(m))}</td><td class="c">الدرجة كتابة</td><td></td><td class="c">المصحح</td><td></td><td class="c">المراجع</td><td></td></tr>
  <tr><td colspan="4"></td><td class="c">التوقيع</td><td></td><td class="c">التوقيع</td><td></td></tr></table>
  <table class="mh mn"><tr><td style="width:12%">الاسم :</td><td style="width:50%"></td><td style="width:14%">رقم الجلوس :</td><td></td></tr></table>`}`;
}
const mQH = (t, mk) => `<div class="mqh"><span>${t}</span><span class="mmk"><span></span><span>${mk}</span></span></div>`;
const mDeg = (n) => `${ARD(n).replace('.', '٫')} ${n === 1 ? 'درجة' : n === 2 ? 'درجتان' : n <= 10 ? 'درجات' : 'درجة'}`;
function numberLineSVG(sol, txt) { // خط أعداد يناسب أعداد السؤال: −٦…٦ افتراضيًا، ومقياس أوسع (بخطوة ٥ أو ١٠ …) إن كانت الأعداد كبيرة
  const nums = (typeof gNums === 'function' && txt ? gNums(String(txt)) : []).filter((x) => Number.isFinite(x) && Math.abs(x) < 1e5);
  let a = -6; let b = 6; let st = 1;
  if (nums.length && Math.max(...nums.map(Math.abs)) > 12) {
    let lo = Math.min(...nums); let hi = Math.max(...nums); if (lo < 0) { hi = Math.max(hi, -lo); lo = Math.min(lo, -hi); } else if (lo < hi * 0.6) lo = 0; const span = Math.max(hi - lo, 1);
    st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((x) => span / x <= 10) || 1000;
    a = lo === 0 ? 0 : Math.floor((lo - span * 0.12) / st) * st; b = hi === 0 ? 0 : Math.ceil((hi + span * 0.12) / st) * st;
  }
  const n = Math.round((b - a) / st); const u = Math.max(26, Math.min(54, 520 / n)); const W = n * u + 40; const X = (x) => 20 + ((x - a) / st) * u;
  let g = `<line x1="4" y1="22" x2="${W - 4}" y2="22" stroke="#000" stroke-width="1.3"/><path d="M4 22 l8 -4 v8z M${W - 4} 22 l-8 -4 v8z"/>`;
  for (let k = 0; k <= n; k++) { const x = a + k * st; g += `<line x1="${X(x)}" y1="16" x2="${X(x)}" y2="28" stroke="#000"/><text x="${X(x)}" y="44" font-size="12" text-anchor="middle" font-family="Arial" style="direction:ltr;unicode-bidi:isolate">${x < 0 ? '−' + ARD(-x) : ARD(x)}</text>`; }
  return `<svg width="${W}" height="50" viewBox="0 0 ${W} 50" style="direction:ltr;max-width:100%">${g}</svg>`;
}
function mathBody(ka) {
  if (isArF(EXAM)) return arBody(ka);
  if (isScF(EXAM)) return scBody(ka);
  if (isPrimF(EXAM)) return mathBodyP(ka);
  const m = EXAM.meta; let h = (isC23(m) ? `<div class="c23w ${mtOf(m)}">` : '') + mathHeaderHTML(m, ka); const cl = isC23(m) ? '</div>' : '';
  const sumMk = (l) => l.reduce((a, x) => a + x.mk, 0);
  const gs = mtOf(m) === 'c3' ? 0.62 : 1;
  const AUTO = isAutoM(m); const shade = AUTO ? ' ثم ظلّل في ورقة الإجابة' : '';
  h += mQH(`السؤال الأول / اختر الإجابة الصحيحة لكل مما يلي${shade} :`, mDeg(sumMk(EXAM.mcq)));
  EXAM.mcq.forEach((q, i) => {
    const long = !q.og && q.options.some((o) => mText(o).length > 22);
    h += q.g ? (gWide(q.g) ? `<table class="mq"><tr><td class="st" colspan="4">${ARD(i + 1)}/ ${mHTML(q.q)}<div class="og">${gSVG(q.g, { w: Math.round(gW(q.g) * gs) })}</div></td></tr>` : `<table class="mq"><tr><td class="st" colspan="${long ? 1 : 3}">${ARD(i + 1)}/ ${mHTML(q.q)}</td><td class="gc">${gSVG(q.g, { w: Math.round(gW(q.g) * gs) })}</td></tr>`) : `<table class="mq"><tr><td class="st" colspan="${long ? 2 : 4}">${ARD(i + 1)}/ ${mHTML(q.q)}</td></tr>`;
    const cell = (j) => `<td class="o${ka && q.ans === j ? ' ok' : ''}"><b class="ol" style="unicode-bidi:isolate;direction:rtl">${MLET[j]})</b> <span class="oc" style="unicode-bidi:isolate">${mHTML(q.options[j])}</span>${q.og ? `<div class="og">${gSVG(q.og[j], { w: Math.round(gWo(q.og[j]) * gs) })}</div>` : ''}</td>`;
    h += long ? `<tr>${cell(0)}${cell(1)}</tr><tr>${cell(2)}${cell(3)}</tr>` : `<tr>${[0, 1, 2, 3].map(cell).join('')}</tr>`;
    h += '</table>';
  });
  if ((EXAM.mt || []).length) {
    const pm = mMatchPerm(EXAM);
    h += mQH(`${mQName(EXAM, 'mt')} / اختر من العمود ( أ ) ما يناسبه من العمود ( ب )${shade} :`, mDeg(sumMk(EXAM.mt)));
    h += `<table class="mmt"><tr><th class="n">م</th><th>العمود ( أ )</th><th class="a">الإجابة</th><th class="n">الحرف</th><th>العمود ( ب )</th></tr>${EXAM.mt.map((x, i) => `<tr><td class="n">${ARD(i + 1)}</td><td>${mHTML(x.a)}</td><td class="a${ka ? ' mka' : ''}">${ka ? mMatchLet(EXAM, i) : ''}</td><td class="n">${MT_LET[i]}</td><td>${mHTML(EXAM.mt[pm[i]].b)}</td></tr>`).join('')}</table>`;
  }
  const tfW = mtOf(m) === 'a2'; const tfP = tfW || isC23(m);
  if (mtOf(m) === 'c3') h += '<div class="keypage pgb"></div>';
  if (EXAM.tf.length) {
  h += mQH(tfW ? `${mQName(EXAM, 'tf')} / ضع كلمة ( صح ) أو ( خطأ ) أمام كل عبارة مما يلي${shade} :` : `${mQName(EXAM, 'tf')} / ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة${shade} :`, mDeg(sumMk(EXAM.tf)));
  h += `<table class="mtf">${EXAM.tf.map((t, i) => `<tr><td class="n">${ARD(i + 1)}-</td><td>${mHTML(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${mHTML(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}"${tfW ? ' style="width:86px;font-size:12pt"' : ''}>${ka ? (tfW ? (t.ans ? 'صح' : 'خطأ') : (t.ans ? '✓' : '✗')) : tfP ? '(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)' : ''}</td></tr>`).join('')}</table>`;
  }
  if (mtOf(m) === 'c2') {
    h += '<div class="keypage pgb"></div>';
    const base = mSecOrder(EXAM).indexOf('essay');
    for (let g = 0; g * 2 < EXAM.essay.length; g++) {
      const part = EXAM.essay.slice(g * 2, g * 2 + 2);
      h += mQH(`السؤال ${AR_ORDS[base + g] || ''} / أجب عن الأسئلة التالية :`, mDeg(sumMk(part)));
      part.forEach((e, k) => {
        h += `<div class="mes c2"><div class="t"><span class="nb2">${ARD(g * 2 + k + 1)}</span> ${mHTML(e.q)} <small>( ${mDeg(e.mk)} )</small></div>${e.ex.length ? `<div class="ex">${e.ex.map(mHTML).join('<br>')}</div>` : ''}`;
        h += ka ? `<div class="mka st">${e.steps.map((x) => `${mHTML(x.t)} ← ${ARD(x.mk).replace('.', '٫')} ${x.mk === 1 ? 'درجة' : ''}`).join('<br>')}</div>` : `<div class="dl"><i></i><i></i><i></i></div>`;
        if (e.nl) h += `<div class="c">${numberLineSVG(null, e.q + ' ' + (e.ex || []).join(' '))}</div>`;
        h += '</div>';
      });
    }
    h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
    if (ka) h += mathReference();
    return h + cl;
  }
  if (EXAM.essay.length) {
  h += mQH(`${mQName(EXAM, 'essay')} / أجب عمّا يلي :`, mDeg(sumMk(EXAM.essay)));
  if (mtOf(m) === 'c3') h += '<div class="mgrid">';
  EXAM.essay.forEach((e, i) => {
    h += `<div class="mes"><div class="t">${EXAM.essay.length > 1 ? `( ${MLET[i] || ARD(i + 1)} ) ` : ''}${mHTML(e.q)} <small>( ${mDeg(e.mk)} )</small></div>${e.ex.length ? `<div class="ex">${e.ex.map(mHTML).join('<br>')}</div>` : ''}`;
    if (ka) h += `<div class="mka st">${e.steps.map((s) => `${mHTML(s.t)} ← ${ARD(s.mk).replace('.', '٫')} ${s.mk === 1 ? 'درجة' : ''}`).join('<br>')}</div>`;
    else h += `<div class="sp${e.nl ? ' s' : ''}"></div>`;
    if (e.nl) h += `<div class="c">${numberLineSVG(null, e.q + ' ' + (e.ex || []).join(' '))}</div>`;
    h += '</div>';
  });
  if (mtOf(m) === 'c3') h += '</div>';
  }
  h += '<div class="mend">انتهت الأسئلة &nbsp;&nbsp; مع تمنياتي لكم بالتوفيق والنجاح' + (m.teacher && hasAr(m.teacher) ? `<br>المعلم: ${esc(m.teacher)}` : '') + '</div>';
  if (ka) h += mathReference();
  return h + cl;
}
// المرجعية: جدول المواصفات (المطلوب والمحقق) ومصدر كل فقرة (الدرس والصفحة والهدف والمستوى)
function mathReference() {
  const f = EXAM; const s = MATH_SPECS[mspecKey(f.meta)]; const chs = s.chapters.filter((c) => f.meta.chs.includes(c.n));
  const all = [...f.mcq.map((x, i) => ({ ...x, no: `س١ - ${ARD(i + 1)}`, a: `<span style="unicode-bidi:isolate;direction:rtl">${MLET[x.ans]})</span> <span style="unicode-bidi:isolate">${mHTML(x.options[x.ans])}</span>` })), ...(f.mt || []).map((x, i) => ({ ...x, no: `${mQNo(f, 'mt')} - ${ARD(i + 1)}`, a: `${mMatchLet(f, i)}) ${mHTML(x.b)}` })), ...f.tf.map((x, i) => ({ ...x, no: `${isPrimF(f) ? 'س٢' : mQNo(f, 'tf')} - ${ARD(i + 1)}`, a: x.ans ? '✓' : '✗' })), ...f.essay.map((x, i) => ({ ...x, no: isPrimF(f) ? ({ fill: 'أكمل', calc: x.op === '+' ? 'جمع رأسي' : 'طرح رأسي', word: 'مسألة' }[x.kind] || '') + ' ' + ARD(i + 1) : `${mQNo(f, 'essay')} - ${MLET[i] || ARD(i + 1)}`, a: x.kind === 'calc' || x.kind === 'word' ? ARD(`${x.a} ${x.op === '+' ? '+' : '−'} ${x.b} = ${x.answer}`) : mHTML(x.answer ?? '—') }))];
  const act = {}; all.forEach((it) => { act[it.ch + it.lv] = (act[it.ch + it.lv] || 0) + it.mk; });
  const req = {}; (f.bp && f.bp.cells || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const fx = (x) => ARD((x || 0).toFixed(2)).replace('.', '٫');
  const per = chs.reduce((a, c) => a + c.periods, 0);
  let h = `<div class="mref keypage"><h3>المرجعية : جدول المواصفات ومصدر كل فقرة</h3>
  <p>المرجع: ${s.book ? esc(s.book) + '، و' : ''}جدول مواصفات رياضيات ${esc(s.grade)} للفصل الدراسي ${f.meta.term === '2' ? 'الثاني' : 'الأول'} (${ARD(per)} حصة). وُزّعت الدرجات الأربعون على الفصول بنسبة حصصها، ثم على مستويات الأهداف بنسبة عددها في كل فصل، مع التقريب إلى أقرب درجة بحيث يبقى المجموع ٤٠.</p>
  <table><tr><th rowspan="2">الفصل</th><th rowspan="2">الحصص</th>${MLV.map((l) => `<th colspan="2">${MLVN[l]}</th>`).join('')}<th colspan="2">المجموع</th></tr><tr>${'<th>المطلوب</th><th>المحقق</th>'.repeat(4)}</tr>`;
  const tot = [0, 0, 0, 0, 0, 0, 0, 0];
  chs.forEach((c) => {
    const r = MLV.map((l) => req[c.n + l] || 0); const a = MLV.map((l) => act[c.n + l] || 0);
    r.forEach((v, j) => { tot[j * 2] += v; tot[j * 2 + 1] += a[j]; }); tot[6] += r[0] + r[1] + r[2]; tot[7] += a[0] + a[1] + a[2];
    h += `<tr><td class="r">الفصل ${ARD(c.n)}: ${esc(c.title)}</td><td>${ARD(c.periods)}</td>${r.map((v, j) => `<td>${fx(v)}</td><td><b>${ARD(a[j])}</b></td>`).join('')}<td>${fx(r[0] + r[1] + r[2])}</td><td><b>${ARD(a[0] + a[1] + a[2])}</b></td></tr>`;
  });
  h += `<tr><th>المجموع</th><th>${ARD(per)}</th>${[0, 1, 2, 3].map((j) => `<th>${fx(tot[j * 2])}</th><th>${ARD(tot[j * 2 + 1])}</th>`).join('')}</tr></table>
  <h3>مصدر كل فقرة</h3><table><tr><th>الفقرة</th><th>الإجابة</th><th>الدرجة</th><th>المستوى</th><th>الفصل والدرس</th>${s.book ? '<th>الصفحة</th>' : ''}<th>الهدف (من جدول المواصفات)</th></tr>`;
  all.forEach((it) => { h += `<tr><td style="white-space:nowrap">${it.no}</td><td>${it.a}</td><td>${ARD(it.mk)}</td><td>${MLVN[it.lv]}</td><td class="r">${ARD(it.ch)}-${ARD(it.li + 1)} ${esc(it.lesson)}</td>${s.book ? `<td>${it.page ? ARD(it.page) : ''}</td>` : ''}<td class="r">${esc(it.obj)}</td></tr>`; });
  return h + '</table></div>';
}

// ----- PDF: عبر نافذة الطباعة (تحفظ الخط العربي وترتيبه كما هو) -----
async function mathPrint() {
  // ملف PDF يُبنى مباشرةً بنفس تقسيم المعاينة (صورة لكل صفحة A4 بإطارها): لا نافذة طباعة ولا ترويسة أو تذييل من المتصفح، ويعمل على الجوال
  if (!EXAM) return;
  busyBtns(true); toast('جارٍ تجهيز ملف PDF…', 8000);
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:fixed;left:0;top:0;z-index:-1;background:#fff';
  try {
    if (!window.html2pdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
    if (!window.html2canvas) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    const parts = exportParts(); const g = pvGeom(); const SC = 2.2; const mm = 96 / 25.4;
    document.body.appendChild(wrap);
    const wait = async () => { await Promise.race([Promise.all([...wrap.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))), new Promise((r) => setTimeout(r, 4000))]); await Promise.all([...wrap.querySelectorAll('img')].map((im) => (im.decode ? im.decode().catch(() => 0) : 0))); await new Promise((r) => setTimeout(r, 250)); };
    let pdf = null; const PW = Math.round(210 * mm * SC); const PH = Math.round(297 * mm * SC);
    for (let pi = 0; pi < parts.length; pi++) {
      const pt = parts[pi];
      wrap.innerHTML = await bwS(`<div class="pmeas" style="width:${g.iw}px;background:#fff"><div class="msheet${isPrimF(pt.f) ? ' prim' : ''}">${withForm(pt.f, () => gz(mathBody(pt.ka))).replace(/class="pbreak keypage"/g, 'class="keypage"')}</div></div>`);
      await wait(); const m = wrap.firstElementChild; const gq = await pgPick(m.innerHTML, PGN, !!pt.ka); pgCmp(m, gq); m.style.width = gq.iw + 'px'; await pgImgs(m); negFix(m); paginate(m, gq.pageH);
      const n = Math.max(1, Math.ceil((m.scrollHeight - 24) / gq.pageH));
      if (coverOn()) covFixPages(m, n, gq.pageH);
      for (let i = 0; i < n; i++) {
        const strip = await window.html2canvas(m, { scale: SC, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, x: 0, y: i * gq.pageH, width: gq.iw, height: gq.pageH, windowWidth: Math.max(window.innerWidth, gq.iw + 40), windowHeight: Math.ceil(gq.pageH * (n + 2)) });
        const pg = document.createElement('canvas'); pg.width = PW; pg.height = PH; const cx = pg.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, PW, PH);
        const ox = Math.round(g.m[3] * mm * SC); const oy = Math.round(g.m[0] * mm * SC); const w = Math.round(g.iw * SC); const h = Math.round(g.pageH * SC);
        cx.drawImage(strip, 0, 0, strip.width, strip.height, ox, oy, w, h);
        cx.save(); cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#8a8a8a'; cx.font = `${3.1 * mm * SC}px Arial, sans-serif`; cx.fillText(FOOT_TXT, PW / 2, PH - 4.6 * mm * SC); cx.restore();
        cx.strokeStyle = '#000';
        if (i === 0 && !pt.ka && coverOn()) { /* الكليشة بلا إطار */ }
        else if (isPrimF(pt.f)) { cx.lineWidth = 1 * SC; cx.strokeRect(ox + 0.5 * SC, oy + 0.5 * SC, w - SC, h - SC); cx.strokeRect(ox + 2.5 * SC, oy + 2.5 * SC, w - 5 * SC, h - 5 * SC); }
        else { cx.lineWidth = 1.6 * SC; cx.strokeRect(ox + 0.8 * SC, oy + 0.8 * SC, w - 1.6 * SC, h - 1.6 * SC); }
        const img = pg.toDataURL('image/jpeg', 0.95); pg.width = pg.height = 0; strip.width = strip.height = 0; // تحرير الذاكرة (آيفون)
        if (!pdf) { pdf = await window.html2pdf().set({ margin: 0, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from('<div style="width:10px;height:10px"></div>', 'string').toPdf().get('pdf'); while (pdf.internal.getNumberOfPages() > 1) pdf.deletePage(pdf.internal.getNumberOfPages()); }
        else pdf.addPage('a4', 'portrait');
        pdf.addImage(img, 'JPEG', 0, 0, 210, 297);
      }
    }
    { const lb = pdfLabel(mathFileBase()); pdfMeta(pdf, lb); pdf.save(lb + '.pdf'); }
    toast('تم تنزيل ملف PDF.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف PDF.', 5000); }
  finally { wrap.remove(); busyBtns(false); }
}
function mathFileBase() { // اسم الملف باسم المادة والصف والفصل
  const m = EXAM.meta; const fs = FORMS.length > 1 || fLetter(EXAM) !== 'A' ? exportForms().map((f) => FORM_FILE[fLetter(f)]).join('_') : '';
  return safeName(mathTitle().replace(/^اختبار\s+/, '') + (fs ? ' ' + fs : '')) || 'اختبار';
}
const mathTitle = () => { const m = EXAM.meta; return `اختبار ${isScF(EXAM) ? 'العلوم ' + ((scSpecOf(m) || {}).grade || '') : isArF(EXAM) ? arSubjName(m.agrade) + ' ' + ((aspecOf(m) || {}).grade || '') : 'رياضيات ' + ((MATH_SPECS[mspecKey(m)] || {}).grade || '')} الفصل ${m.term === '2' ? 'الثاني' : 'الأول'}${$('withKey').checked ? ' مع نموذج الإجابة' : ''}`; };

// ----- Word -----
// الكسر وخط الأعداد صورٌ صغيرة (تظهر صحيحة في أي برنامج)، وبقية النص قابل للتعديل
const MIMG = new Map();
function mCanvasPNG(w, h, draw) {
  const s = 4; const cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s; const cx = cv.getContext('2d'); cx.scale(s, s); draw(cx);
  return { data: b64u8(cv.toDataURL('image/png')), w, h };
}
function mFracImg(a, b, red) {
  const k = a + '|' + b + (red ? '|r' : ''); if (MIMG.has(k)) return MIMG.get(k);
  const font = 'bold 15px Arial, Tahoma, sans-serif'; const c0 = document.createElement('canvas').getContext('2d'); c0.font = font;
  const w = Math.ceil(Math.max(c0.measureText(a).width, c0.measureText(b).width)) + 8; const h = 36;
  const r = mCanvasPNG(w, h, (cx) => { cx.font = font; cx.fillStyle = cx.strokeStyle = red ? '#c00000' : '#000'; cx.textAlign = 'center'; cx.direction = 'rtl'; cx.textBaseline = 'middle'; cx.fillText(a, w / 2, 9); cx.fillText(b, w / 2, 28); cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(2, 18); cx.lineTo(w - 2, 18); cx.stroke(); });
  MIMG.set(k, r); return r;
}
function mRootImg(x, red) { // الجذر في Word: صورة صغيرة (الرمز يمين العدد والخط فوقه ممتداً لليسار)
  const k = 'rt|' + x + (red ? '|r' : ''); if (MIMG.has(k)) return MIMG.get(k);
  const font = 'bold 15px Arial, Tahoma, sans-serif'; const c0 = document.createElement('canvas').getContext('2d'); c0.font = font;
  const w = Math.ceil(c0.measureText(x).width) + 18; const h = 26;
  const r = mCanvasPNG(w, h, (cx) => { cx.font = font; cx.direction = 'rtl'; cx.fillStyle = cx.strokeStyle = red ? '#c00000' : '#000'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillText(x, 3, 15.5); cx.lineWidth = 1.4; cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(w - 1, 15); cx.lineTo(w - 4, 13); cx.lineTo(w - 8, 23); cx.lineTo(w - 12, 3); cx.lineTo(1, 3); cx.stroke(); });
  MIMG.set(k, r); return r;
}
function mNumberLineImg() {
  if (MIMG.has('nl')) return MIMG.get('nl');
  const a = -6; const b = 6; const u = 36; const W = (b - a) * u + 40; const X = (x) => 20 + (x - a) * u;
  const r = mCanvasPNG(W, 50, (cx) => {
    cx.strokeStyle = cx.fillStyle = '#000'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(4, 22); cx.lineTo(W - 4, 22); cx.stroke();
    cx.beginPath(); cx.moveTo(4, 22); cx.lineTo(12, 18); cx.lineTo(12, 26); cx.fill(); cx.beginPath(); cx.moveTo(W - 4, 22); cx.lineTo(W - 12, 18); cx.lineTo(W - 12, 26); cx.fill();
    cx.font = '12px Arial'; cx.textAlign = 'center'; cx.lineWidth = 1;
    for (let x = a; x <= b; x++) { cx.beginPath(); cx.moveTo(X(x), 16); cx.lineTo(X(x), 28); cx.stroke(); cx.fillText(x < 0 ? '−' + ARD(-x) : ARD(x), X(x), 44); }
  });
  MIMG.set('nl', r); return r;
}
function mathDocx(D, ka) {
  if (isArF(EXAM)) return arDocx(D, ka);
  if (isScF(EXAM)) return scDocx(D, ka);
  const RED = 'C00000'; const W = 10700; const SZ = 24;
  const T = (t, o = {}) => new D.TextRun({ text: typeof t === 'string' ? t.replace(/(^|[\s(=،{[|×÷+;:<>≤≥])-([٠-٩٫]+)/g, '$1\u202A-$2\u202C') : t, font: 'Arial', size: o.size || SZ, sizeComplexScript: o.size || SZ, bold: o.b, boldComplexScript: o.b, color: o.red ? RED : undefined, rightToLeft: true, superScript: o.sup });
  // نص رياضي ← أجزاء: الكسر صورة، الأس مرتفع، والسالب يسار العدد (LRE…PDF)
  const runs = (s, o = {}) => {
    const out = []; const src = mfix(s); const re = /(-?)\\frac\{([^{}]*)\}\{([^{}]*)\}|\^\{([^{}]*)\}|\^([٠-٩a-zA-Zس-ي]+)|√\s*(?:\{([^{}]*)\}|\(([^()]*)\)|([٠-٩٫a-zA-Zء-ي]+))|(?<![٠-٩٫])(-?)([٠-٩]+)[ \u00a0]*\\frac\{([٠-٩]+)\}\{([٠-٩]+)\}/g; let last = 0; let mm;
    const txt = (x) => x.replace(/(^|[\s(=،{[|×÷+;:<>≤≥])-([٠-٩٫]+)/g, '$1‪-$2‬').replace(/ - /g, ' − ');
    while ((mm = re.exec(src))) {
      const pre = src.slice(last, mm.index); if (pre) out.push(T(txt(pre), o));
      if (mm[10] != null) {
        // عدد كسري: الصورة أولاً ثم العدد الصحيح فيظهر العدد على يسار الكسر في الفقرة العربية كما في الكتاب
        const im = mFracImg(mm[11], mm[12], o.red); out.push(new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.85), height: Math.round(im.h * 0.85) } }));
        out.push(T((mm[9] ? '\u202A-' : '') + mm[10] + (mm[9] ? '\u202C' : ''), o));
      } else if (mm[2] != null || mm[3] != null) {
        if (mm[1]) out.push(T('‪-', o));
        const im = mFracImg(mm[2], mm[3], o.red); out.push(new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.85), height: Math.round(im.h * 0.85) } }));
        if (mm[1]) out.push(T('‬', o));
      } else if (mm[6] != null || mm[7] != null || mm[8] != null) {
        const im = mRootImg(mm[6] ?? mm[7] ?? mm[8], o.red); out.push(new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.85), height: Math.round(im.h * 0.85) } }));
      } else out.push(T(mm[4] || mm[5], { ...o, sup: true }));
      last = re.lastIndex;
    }
    const rest = src.slice(last); if (rest) out.push(T(txt(rest), o));
    return out;
  };
  const P = (ch, o = {}) => new D.Paragraph({ bidirectional: true, alignment: o.align || D.AlignmentType.RIGHT, spacing: { before: o.before || 0, after: o.after ?? 40 }, keepNext: o.keep, keepLines: true, children: Array.isArray(ch) ? ch : [T(ch, o)], border: o.border, indent: o.indent });
  const sb = { style: D.BorderStyle.SINGLE, size: 8, color: '000000' }; const nb = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const ALL = { top: sb, bottom: sb, left: sb, right: sb }; const NONE = { top: nb, bottom: nb, left: nb, right: nb };
  const Cc = (ch, o = {}) => new D.TableCell({ children: Array.isArray(ch) ? ch : [ch], columnSpan: o.span, rowSpan: o.rows, width: o.w ? { size: o.w, type: D.WidthType.DXA } : undefined, verticalAlign: D.VerticalAlign.CENTER, borders: o.borders || ALL, shading: o.fill ? { type: D.ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 50, bottom: 50, left: 90, right: 90 } });
  const Tb = (cols, rows) => new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: cols.reduce((a, b) => a + b, 0), type: D.WidthType.DXA }, columnWidths: cols, rows });
  const R = (cells, o = {}) => new D.TableRow({ children: cells, cantSplit: true, height: o.h ? { value: o.h, rule: D.HeightRule.ATLEAST } : undefined });
  const gap = (h = 120) => new D.Paragraph({ spacing: { before: 0, after: 0, line: h, lineRule: D.LineRuleType.EXACT }, children: [new D.TextRun({ text: '', size: 2 })] });
  const CEN = D.AlignmentType.CENTER; const m = EXAM.meta; const s = MATH_SPECS[mspecKey(m)] || {}; const yr = ARD(String(m.year || '').trim());
  const k = [];
  if (ka) k.push(P([T('نموذج الإجابة', { b: true, red: true, size: 30 })], { align: CEN, after: 80 }));
  const lines = (arr) => arr.map((l) => P([T(l, { b: true })], { after: 30 }));
  k.push(Tb([3850, 3000, 3850], [
    R([Cc(lines(['المملكة العربية السعودية', 'وزارة التعليم', mDir(m), hasAr(m.school) ? m.school : 'مدرسة ..................'])),
      Cc([new D.Paragraph({ alignment: CEN, children: [docxImgRun(D, LOGO, 116, 62)] })]),
      Cc(lines([`الصف : ${s.grade || ''}`, 'المادة : رياضيات', `الزمن : ${perOf(m) ? perTimeAr(m) : hasAr(m.time) ? m.time : 'ساعتان ونصف'}`, `التاريخ :      /      / ${yr}هـ`]))]),
    R([Cc(P([T(perOf(m) ? `اختبار ${perName(m)} – الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} للعام الدراسي ${yr}هـ` : `اختبار نهائي الفصل الدراسي ${m.term === '2' ? 'الثاني' : 'الأول'} ( ${roundAr(m)} ) للعام الدراسي ${yr}هـ${isAltM(m) ? ' — الاختبار البديل' : ''}`, { b: true })], { align: CEN, after: 0 }), { span: 3 })]),
  ]));
  const B = (t) => Cc(P([T(t, { b: true })], { align: CEN, after: 0 })); const E = (o = {}) => Cc(P('', { after: 0 }), o);
  if (perOf(m)) { k.push(gap(120)); k.push(Tb([1500, 5200, 1500, 1400], [R([B('اسم الطالب :'), E(), B('الدرجة'), B(`/ ${ARD(perTot(m))}`)], { h: 520 })])); } else {
  k.push(Tb([1300, 850, 1300, 1700, 1100, 1700, 1050, 1700], [R([B('الدرجة رقمًا'), B(ARD(perTot(m))), B('الدرجة كتابة'), E(), B('المصحح'), E(), B('المراجع'), E()], { h: 420 }), R([E({ span: 4 }), B('التوقيع'), E(), B('التوقيع'), E()], { h: 420 })]));
  k.push(gap(160)); k.push(Tb([1300, 5300, 1700, 2400], [R([B('الاسم :'), E(), B('رقم الجلوس :'), E()], { h: 420 })]));
  }
  if (coverAny() && !ka) { k.length = 0; coverDocx(D, k); }
  if (isPrimF(EXAM)) { mathDocxPrim(D, ka, k, { T, runs, P, Cc, Tb, R, gap, CEN, W, NONE }); if (ka) k.push(...mathRefDocx(D, T, runs, P, Cc, Tb, R)); return k; }
  const qhead = (t, mk) => { k.push(gap(220)); k.push(Tb([8500, 1100, 1100], [R([Cc(P([T(t, { b: true })], { after: 0, keep: true }), { borders: NONE }), Cc(P('', { after: 0 })), Cc(P([T(mk, { b: true })], { align: CEN, after: 0 }))])])); k.push(gap(80)); };
  const sum = (l) => l.reduce((a, x) => a + x.mk, 0);
  const AUTO = isAutoM(m); const shade = AUTO ? ' ثم ظلّل في ورقة الإجابة' : ''; const tfW = mtOf(m) === 'a2';
  qhead(`السؤال الأول / اختر الإجابة الصحيحة لكل مما يلي${shade} :`, mDeg(sum(EXAM.mcq)));
  const ow = Math.floor(W / 4);
  EXAM.mcq.forEach((q, i) => {
    const long = q.options.some((o) => mText(o).length > 22); const w = long ? ow * 2 : ow;
 const gImg = (g, w0) => { const im = GPNG.get(gSVG(g, { w: w0 })); return im ? new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.9), height: Math.round(im.h * 0.9) } }) : T(''); };
    const opt = (j) => { const ok = ka && q.ans === j; return Cc([P([T(`${MLET[j]})  `, { b: true, red: ok }), ...runs(q.options[j], { red: ok, b: ok })], { after: 0 }), ...(q.og ? [new D.Paragraph({ alignment: CEN, children: [gImg(q.og[j], gWo(q.og[j]))] })] : [])], { w, fill: ok ? 'FDE2E2' : undefined }); };
    const stem = P([T(`${ARD(i + 1)}/ `, { b: true }), ...runs(q.q, { b: true })], { after: 0, keep: true });
    if (q.g && gWide(q.g)) { k.push(Tb([ow, ow, ow, ow], [R([Cc([stem, new D.Paragraph({ alignment: CEN, children: [gImg(q.g, gW(q.g))] })], { span: 4 })]), R([0, 1, 2, 3].map(opt), { h: 480 })])); return; }
    if (q.g) { k.push(Tb([ow, ow, ow, ow], [R([Cc(stem, { span: 3 }), Cc(new D.Paragraph({ alignment: CEN, children: [gImg(q.g, gW(q.g))] }))]), R([0, 1, 2, 3].map(opt), { h: 480 })])); return; }
    k.push(long ? Tb([w, w], [R([Cc(stem, { span: 2 })], { h: 480 }), R([opt(0), opt(1)], { h: 440 }), R([opt(2), opt(3)], { h: 440 })]) : Tb([ow, ow, ow, ow], [R([Cc(stem, { span: 4 })], { h: 480 }), R([0, 1, 2, 3].map(opt), { h: 480 })]));
  });
  if ((EXAM.mt || []).length) {
    const pm = mMatchPerm(EXAM); const HB = (t) => Cc(P([T(t, { b: true })], { align: CEN, after: 0 }), { fill: 'EEF2F7' });
    qhead(`${mQName(EXAM, 'mt')} / اختر من العمود ( أ ) ما يناسبه من العمود ( ب )${shade} :`, mDeg(sum(EXAM.mt)));
    k.push(Tb([600, 3800, 1000, 900, 4400], [R([HB('م'), HB('العمود ( أ )'), HB('الإجابة'), HB('الحرف'), HB('العمود ( ب )')], { h: 420 }), ...EXAM.mt.map((x, i) => R([
      Cc(P([T(ARD(i + 1), { b: true })], { align: CEN, after: 0 })), Cc(P(runs(x.a), { after: 0 })),
      Cc(P([T(ka ? mMatchLet(EXAM, i) : '', { b: true, red: true, size: 26 })], { align: CEN, after: 0 })),
      Cc(P([T(MT_LET[i], { b: true })], { align: CEN, after: 0 })), Cc(P(runs(EXAM.mt[pm[i]].b), { after: 0 })),
    ], { h: 500 }))]));
  }
  if (EXAM.tf.length) {
  qhead(tfW ? `${mQName(EXAM, 'tf')} / ضع كلمة ( صح ) أو ( خطأ ) أمام كل عبارة مما يلي${shade} :` : `${mQName(EXAM, 'tf')} / ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة${shade} :`, mDeg(sum(EXAM.tf)));
  k.push(Tb([700, 8800, 1200], EXAM.tf.map((t, i) => R([
    Cc(P([T(`${ARD(i + 1)}-`, { b: true })], { align: CEN, after: 0 })),
    Cc(P([...runs(t.s), ...(ka && !t.ans && t.fix ? [T('  ( الصواب: ', { red: true, size: 20 }), ...runs(t.fix, { red: true, size: 20 }), T(' )', { red: true, size: 20 })] : [])], { after: 0 })),
    Cc(P([T(ka ? (tfW ? (t.ans ? 'صح' : 'خطأ') : (t.ans ? '✓' : '✗')) : tfW ? '(            )' : '', { b: true, red: ka, size: tfW ? 22 : 28 })], { align: CEN, after: 0 })),
  ], { h: 540 }))));
  }
  if (EXAM.essay.length) {
  qhead(`${mQName(EXAM, 'essay')} / أجب عمّا يلي :`, mDeg(sum(EXAM.essay)));
  const line = { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } };
  EXAM.essay.forEach((e, n) => {
    k.push(P([...(EXAM.essay.length > 1 ? [T(`( ${MLET[n] || ARD(n + 1)} ) `, { b: true })] : []), ...runs(e.q, { b: true }), T(`  ( ${mDeg(e.mk)} )`, { size: 20 })], { before: 160, after: 80, keep: true }));
    e.ex.forEach((x) => k.push(P(runs(x, { size: 28 }), { indent: { right: 600 }, after: 60, keep: true })));
    if (ka) e.steps.forEach((st) => k.push(P([...runs(st.t, { red: true, b: true }), T(`  ← ${ARD(st.mk).replace('.', '٫')}`, { red: true, b: true })], { indent: { right: 400 }, after: 40 })));
    else for (let i = 0; i < (e.nl ? 2 : 5); i++) k.push(P('', { after: 160 }));
    if (e.nl) { const im = mNumberLineImg(); k.push(new D.Paragraph({ alignment: CEN, spacing: { before: 80, after: 80 }, children: [new D.ImageRun({ data: im.data, transformation: { width: 470, height: 52 } })] })); }
    if (n < EXAM.essay.length - 1) k.push(P('', { after: 60, border: line }));
  });
  }
  { const tch = m.teacher && hasAr(m.teacher) ? m.teacher : '';
    k.push(new D.Paragraph({ alignment: CEN, bidirectional: true, children: [T('انتهت الأسئلة      مع تمنياتي لكم بالتوفيق والنجاح', { b: true }), ...(tch ? [new D.TextRun({ text: 'المعلم: ' + tch, bold: true, rightToLeft: true, break: 1 })] : [])],
      frame: { type: 'alignment', width: 9000, height: tch ? 700 : 400, anchor: { horizontal: D.FrameAnchorType.MARGIN, vertical: D.FrameAnchorType.MARGIN }, alignment: { x: D.HorizontalPositionAlign.CENTER, y: D.VerticalPositionAlign.BOTTOM } } })); }
  if (ka) k.push(...mathRefDocx(D, T, runs, P, Cc, Tb, R));
  return k;
}
function docxImgRun(D, dataUrl, w, h) { return new D.ImageRun({ data: b64u8(dataUrl), transformation: { width: w, height: h } }); }
function mathRefDocx(D, T, runs, P, Cc, Tb, R) {
  const f = EXAM; const s = MATH_SPECS[mspecKey(f.meta)]; const chs = s.chapters.filter((c) => f.meta.chs.includes(c.n)); const CEN = D.AlignmentType.CENTER;
  const all = [...f.mcq.map((x, i) => ({ ...x, no: `س١ - ${ARD(i + 1)}`, a: [T(`${MLET[x.ans]}) `, { size: 18 }), ...runs(x.options[x.ans], { size: 18 })] })), ...(f.mt || []).map((x, i) => ({ ...x, no: `${mQNo(f, 'mt')} - ${ARD(i + 1)}`, a: [T(`${mMatchLet(f, i)}) `, { size: 18 }), ...runs(x.b, { size: 18 })] })), ...f.tf.map((x, i) => ({ ...x, no: `${isPrimF(f) ? 'س٢' : mQNo(f, 'tf')} - ${ARD(i + 1)}`, a: [T(x.ans ? '✓' : '✗', { size: 18 })] })), ...f.essay.map((x, i) => ({ ...x, no: isPrimF(f) ? ({ fill: 'أكمل', calc: x.op === '+' ? 'جمع رأسي' : 'طرح رأسي', word: 'مسألة' }[x.kind] || '') + ' ' + ARD(i + 1) : `${mQNo(f, 'essay')} - ${MLET[i] || ARD(i + 1)}`, a: x.kind === 'calc' || x.kind === 'word' ? [T(ARD(`${x.a} ${x.op === '+' ? '+' : '−'} ${x.b} = ${x.answer}`), { size: 18 })] : runs(String(x.answer ?? '—'), { size: 18 }) }))];
  const act = {}; all.forEach((it) => { act[it.ch + it.lv] = (act[it.ch + it.lv] || 0) + it.mk; });
  const req = {}; (f.bp && f.bp.cells || []).forEach((x) => { req[x.ch + x.lv] = x.req; });
  const fx = (x) => ARD((x || 0).toFixed(2)).replace('.', '٫'); const per = chs.reduce((a, c) => a + c.periods, 0);
  const S = (t, o = {}) => Cc(P([T(String(t), { size: 18, b: o.b })], { align: o.al || CEN, after: 0 }), { fill: o.fill, span: o.span, rows: o.rows });
  const H = (t, o = {}) => S(t, { ...o, b: true, fill: 'E9EEF6' });
  const k = [new D.Paragraph({ children: [new D.PageBreak()] }), P([T('المرجعية : جدول المواصفات ومصدر كل فقرة', { b: true, size: 30 })], { align: CEN, after: 120 }),
    P([T(`المرجع: ${s.book ? s.book + '، و' : ''}جدول مواصفات رياضيات ${s.grade} للفصل الدراسي ${f.meta.term === '2' ? 'الثاني' : 'الأول'} (${ARD(per)} حصة). وُزّعت الدرجات الأربعون على الفصول بنسبة حصصها، ثم على مستويات الأهداف بنسبة عددها في كل فصل، مع التقريب إلى أقرب درجة بحيث يبقى المجموع ٤٠.`, { size: 20 })], { after: 120 })];
  const rows = [R([H('الفصل', { rows: 2 }), H('الحصص', { rows: 2 }), H('معرفة', { span: 2 }), H('تطبيق', { span: 2 }), H('استدلال', { span: 2 }), H('المجموع', { span: 2 })]), R(Array(4).fill(['المطلوب', 'المحقق']).flat().map((x) => H(x)))];
  const tot = [0, 0, 0, 0, 0, 0, 0, 0];
  chs.forEach((c) => {
    const r = MLV.map((l) => req[c.n + l] || 0); const a = MLV.map((l) => act[c.n + l] || 0);
    r.forEach((v, j) => { tot[j * 2] += v; tot[j * 2 + 1] += a[j]; }); tot[6] += r[0] + r[1] + r[2]; tot[7] += a[0] + a[1] + a[2];
    rows.push(R([S(`الفصل ${ARD(c.n)}: ${c.title}`, { al: D.AlignmentType.RIGHT }), S(ARD(c.periods)), ...r.flatMap((v, j) => [S(fx(v)), S(ARD(a[j]), { b: true })]), S(fx(r[0] + r[1] + r[2])), S(ARD(a[0] + a[1] + a[2]), { b: true })]));
  });
  rows.push(R([H('المجموع'), H(ARD(per)), ...[0, 1, 2, 3].flatMap((j) => [H(fx(tot[j * 2])), H(ARD(tot[j * 2 + 1]))])]));
  k.push(Tb([2900, 700, 890, 890, 890, 890, 890, 890, 880, 880], rows));
  k.push(P([T('مصدر كل فقرة', { b: true, size: 28 })], { align: CEN, before: 240, after: 100 }));
  const hasP = !!s.book; const cw = hasP ? [950, 1900, 650, 950, 2700, 650, 2900] : [950, 2100, 650, 950, 2950, 3100];
  const r2 = [R(['الفقرة', 'الإجابة', 'الدرجة', 'المستوى', 'الفصل والدرس', ...(hasP ? ['الصفحة'] : []), 'الهدف (من جدول المواصفات)'].map((x) => H(x)))];
  all.forEach((it) => r2.push(R([S(it.no), Cc(P(it.a, { align: CEN, after: 0 })), S(ARD(it.mk)), S(MLVN[it.lv]), S(`${ARD(it.ch)}-${ARD(it.li + 1)} ${it.lesson}`, { al: D.AlignmentType.RIGHT }), ...(hasP ? [S(it.page ? ARD(it.page) : '')] : []), S(it.obj, { al: D.AlignmentType.RIGHT })])));
  k.push(Tb(cw, r2));
  return k;
}
async function mathExportDOCX() {
  busyBtns(true);
  try {
    if (!window.docx) await loadScript('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js');
    const D = gzDocx(await dxLevel()); let kids = []; await bwPrep();
    // الرسوم صورٌ في Word: نجهزها أولاً (بنفس مقاسات الورقة)
    const svgs = []; exportForms().forEach((f) => f.mcq.forEach((q) => { if (q.g) svgs.push(gSVG(q.g, { w: gW(q.g) })); (q.og || []).forEach((g) => svgs.push(gSVG(g, { w: gWo(g) }))); }));
    await Promise.all(exportForms().filter(isScF).flatMap((f) => scItems(f).filter((x) => x.kind === 'diag' && x.pic)).map((x) => scDiagPNG(scDiagSVG(x))));
    await Promise.all(svgs.map(gPNG));
    exportParts().forEach((pt, i) => { if (i) kids.push(new D.Paragraph({ children: [new D.PageBreak()] })); kids = kids.concat(withForm(pt.f, () => mathDocx(D, pt.ka))); });
    const bd = { style: D.BorderStyle.SINGLE, size: 12, color: '000000', space: 18 };
    const doc = new D.Document({ styles: { default: { document: { run: { font: 'Arial', rightToLeft: true } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 560, bottom: 560, left: 600, right: 600, footer: 180 }, borders: { pageBorders: { display: 'allPages', offsetFrom: 'page' }, pageBorderTop: bd, pageBorderBottom: bd, pageBorderLeft: bd, pageBorderRight: bd } } }, footers: { default: docxFoot(D) }, children: kids }] });
    const blob = await D.Packer.toBlob(doc);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfLabel(mathFileBase()) + '.docx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('تم تنزيل ملف Word.');
  } catch (e) { console.error(e); toast('تعذّر إنشاء ملف Word.'); }
  finally { busyBtns(false); }
}

// ===================== الرسوم البيانية للرياضيات =====================
// الذكاء الاصطناعي يصف الرسم بالأرقام (مستقيمات، قطع مكافئ، قيمة مطلقة، أشعة، نقاط، خط أعداد)،
// والأداة ترسمه بدقة، وتحسب الإجابة بنفسها حيث يمكن (التقاطع، الميل، اختبار الخط الرأسي، عدد الحلول).
const gWide = (g) => g && (g.type === 'bar' || g.type === 'linechart' || g.type === 'dotplot' || g.type === 'pie' || g.type === 'tally');
const gW = (g) => (g.type === 'objs' ? (g.groups.length > 1 ? 330 : 220) : g.type === 'blocks' ? 150 : g.type === 'shape' ? 150 : g.type === 'fcirc' || g.type === 'fgrid' ? 140 : g.type === 'fbar' ? 230 : g.type === 'angle' ? 180 : g.type === 'solid' ? 230 : g.type === 'parr' ? Math.min(250, g.c * 22 + 24) : g.type === 'pv' ? 300 : g.type === 'rline' ? 300 : g.type === 'bmodel' ? 250 : g.type === 'tri3' || g.type === 'poly' || g.type === 'rtri' ? 210 : g.type === 'apair' || g.type === 'stem' ? 200 : g.type === 'box' ? 270 : g.type === 'tframe' ? (g.frames.length > 1 ? 330 : 190) : g.type === 'pnl' ? 300 : g.type === 'tally' ? 230 : gWide(g) ? 270 : g.type === 'numberline' ? 300 : 150);
const gWo = (g) => (g.type === 'numberline' ? 160 : gWide(g) ? 150 : 140);
const gL = (v) => (v < 0 ? '\u2066-' + ARD(-v) + '\u2069' : ARD(v)); // السالب يسار العدد
const GCOL = ['#1f6fd1', '#d1342b', '#1d8a4e', '#8a4fd1'];
const gNum = (v, lo = -50, hi = 50) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : 0; };
// تنظيف وصف الرسم القادم من النموذج
function gClean(g) {
  if (!g || typeof g !== 'object') return null;
  const lab = (x, n = 24) => String(x ?? '').replace(/[<>]/g, '').trim().slice(0, n);
  if (g.type === 'bar' || g.type === 'linechart') { // تمثيل بالأعمدة / بالخطوط
    const cats = (Array.isArray(g.cats) ? g.cats : []).slice(0, 8).map(lab); const vals = (Array.isArray(g.vals) ? g.vals : []).slice(0, cats.length).map((v) => gNum(v, 0, 100000));
    if (cats.length < 2 || vals.length !== cats.length) return null;
    return { type: g.type, title: lab(g.title, 40), xlabel: lab(g.xlabel), ylabel: lab(g.ylabel), cats, vals };
  }
  if (g.type === 'tally') { // جدول الإشارات
    const cats = (Array.isArray(g.cats) ? g.cats : []).slice(0, 6).map((x) => lab(x, 16)); const vals = (Array.isArray(g.vals) ? g.vals : []).slice(0, cats.length).map((v) => Math.round(gNum(v, 0, 30)));
    if (cats.length < 2 || vals.length !== cats.length) return null;
    return { type: 'tally', title: lab(g.title, 40), head: lab(g.head || 'العدد', 16), cats, vals };
  }
  if (g.type === 'pie') { // التمثيل بالقطاعات الدائرية
    const cats = (Array.isArray(g.cats) ? g.cats : []).slice(0, 6).map((x) => lab(x, 16)); const vals = (Array.isArray(g.vals) ? g.vals : []).slice(0, cats.length).map((v) => gNum(v, 0, 100000));
    if (cats.length < 2 || vals.length !== cats.length || vals.some((v) => v <= 0)) return null;
    return { type: 'pie', title: lab(g.title, 40), cats, vals, show: ['frac', 'pct', 'val'].includes(g.show) ? g.show : '' };
  }
  if (g.type === 'dotplot') { // التمثيل بالنقاط
    let data = (Array.isArray(g.data) ? g.data : []).slice(0, 40).map((v) => Math.round(gNum(v, -100, 1000)));
    if (data.length < 3) return null;
    let [a, b] = Array.isArray(g.range) ? g.range.map((v) => Math.round(gNum(v, -100, 1000))) : [Math.min(...data), Math.max(...data)];
    a = Math.min(a, ...data); b = Math.max(b, ...data); if (b - a > 24) return null; if (b - a < 4) b = a + 4;
    return { type: 'dotplot', title: lab(g.title, 40), range: [a, b], data };
  }
  if (g.type === 'numberline') {
    const r = Array.isArray(g.range) ? g.range : [-6, 6]; let a = Math.round(gNum(r[0], -20, 20)); let b = Math.round(gNum(r[1], -20, 20)); if (b - a < 4) { a = -6; b = 6; }
    const sol = (Array.isArray(g.sol) ? g.sol : []).slice(0, 3).map((s) => ({ a: s.a == null ? null : gNum(s.a, a, b), b: s.b == null ? null : gNum(s.b, a, b), ca: !!s.ca, cb: !!s.cb }));
    const pts = (Array.isArray(g.pts) ? g.pts : []).slice(0, 6).map((p) => ({ x: gNum(p.x ?? p, a, b), c: p.c !== false }));
    return { type: 'numberline', range: [a, b], sol, pts };
  }
  const r = Array.isArray(g.range) ? g.range.map((x) => Math.round(gNum(x, -15, 15))) : [];
  let [x0, x1, y0, y1] = r.length === 4 ? r : [-5, 5, -5, 5];
  if (x1 - x0 < 4) { x0 = -5; x1 = 5; } if (y1 - y0 < 4) { y0 = -5; y1 = 5; }
  if (x0 > 0) x0 = 0; if (y0 > 0) y0 = 0; if (x1 < 0) x1 = 0; if (y1 < 0) y1 = 0; // المحوران ظاهران دائماً
  const clamp5 = mMax5() && (x0 < -5 || x1 > 5 || y0 < -5 || y1 > 5); if (clamp5) { x0 = -5; x1 = 5; y0 = -5; y1 = 5; }
  const K = ['line', 'vline', 'parab', 'abs', 'ray', 'seg', 'pts', 'circle'];
  const items = (Array.isArray(g.items) ? g.items : []).filter((it) => it && K.includes(it.k)).slice(0, 5).map((it) => {
    const P = (p) => (Array.isArray(p) ? [gNum(p[0]), gNum(p[1])] : [0, 0]);
    switch (it.k) {
      case 'line': return { k: 'line', m: gNum(it.m), b: gNum(it.b) };
      case 'vline': return { k: 'vline', x: gNum(it.x) };
      case 'parab': return { k: 'parab', a: gNum(it.a, -10, 10) || 1, b: gNum(it.b), c: gNum(it.c) };
      case 'abs': return { k: 'abs', a: gNum(it.a, -10, 10) || 1, h: gNum(it.h), v: gNum(it.v) };
      case 'ray': { const v = Array.isArray(it.v) ? [gNum(it.v[0], -10, 10), gNum(it.v[1], -10, 10)] : [1, 0]; return { k: 'ray', p: P(it.p), v: v[0] || v[1] ? v : [1, 0], open: !!it.open }; }
      case 'seg': return { k: 'seg', p: P(it.p), q: P(it.q), op: !!it.op, oq: !!it.oq };
      case 'pts': return { k: 'pts', p: (Array.isArray(it.p) ? it.p : []).slice(0, 12).map(P), lab: !!it.lab };
      default: return { k: 'circle', c: P(it.c), r: Math.max(0.5, gNum(it.r, 0, 10)) };
    }
  });
  if (!items.length) return null;
  if (clamp5 && items.some((it) => it.k === 'pts' && it.p.some((q) => Math.abs(q[0]) > 5 || Math.abs(q[1]) > 5))) return null;
  return { type: 'plane', range: [x0, x1, y0, y1], items };
}
// قيم ص لكل عنصر عند س (لاختبار الخط الرأسي): مصفوفة قيم، أو Infinity لخط رأسي
function gYs(it, x) {
  const e = 1e-9;
  switch (it.k) {
    case 'line': return [it.m * x + it.b];
    case 'vline': return Math.abs(x - it.x) < e ? [Infinity] : [];
    case 'parab': return [it.a * x * x + it.b * x + it.c];
    case 'abs': return [it.a * Math.abs(x - it.h) + it.v];
    case 'ray': {
      const [px, py] = it.p; const [vx, vy] = it.v;
      if (Math.abs(vx) < e) return Math.abs(x - px) < e ? [Infinity] : [];
      const t = (x - px) / vx; if (t < -e || (it.open && Math.abs(t) < e)) return [];
      return [py + t * vy];
    }
    case 'seg': {
      const [ax, ay] = it.p; const [bx, by] = it.q;
      if (Math.abs(ax - bx) < e) return Math.abs(x - ax) < e && Math.abs(ay - by) > e ? [Infinity] : Math.abs(x - ax) < e ? [ay] : [];
      const t = (x - ax) / (bx - ax); if (t < -e || t > 1 + e) return [];
      if ((it.op && Math.abs(t) < e) || (it.oq && Math.abs(t - 1) < e)) return [];
      return [ay + t * (by - ay)];
    }
    case 'pts': return it.p.filter((p) => Math.abs(p[0] - x) < e).map((p) => p[1]);
    case 'circle': { const d = it.r * it.r - (x - it.c[0]) ** 2; if (d < -e) return []; const s = Math.sqrt(Math.max(0, d)); return s < 1e-6 ? [it.c[1]] : [it.c[1] - s, it.c[1] + s]; }
    default: return [];
  }
}
// هل الرسم دالة؟ (اختبار الخط الرأسي على نقاط كثيفة ونقاط بداية الأشعة والقطع)
function gIsFunction(g) {
  if (!g || g.type !== 'plane') return null;
  const [x0, x1] = g.range; const xs = new Set();
  for (let x = x0; x <= x1 + 1e-9; x += 0.125) xs.add(+x.toFixed(4));
  g.items.forEach((it) => { if (it.p && !Array.isArray(it.p[0])) xs.add(it.p[0]); if (it.q) xs.add(it.q[0]); if (it.k === 'vline') xs.add(it.x); if (it.k === 'pts') it.p.forEach((p) => xs.add(p[0])); if (it.k === 'circle') xs.add(it.c[0]); });
  for (const x of xs) {
    const ys = []; g.items.forEach((it) => ys.push(...gYs(it, x)));
    if (ys.includes(Infinity)) return false;
    const u = []; ys.forEach((y) => { if (!u.some((z) => Math.abs(z - y) < 1e-6)) u.push(y); });
    if (u.length > 1) return false;
  }
  return true;
}
const gLines = (g) => (g && g.type === 'plane' ? g.items.filter((x) => x.k === 'line' || x.k === 'vline') : []);
function gIntersect(a, b) {
  if (a.k === 'vline' && b.k === 'vline') return null;
  if (a.k === 'vline') return [a.x, b.m * a.x + b.b]; if (b.k === 'vline') return [b.x, a.m * b.x + a.b];
  if (Math.abs(a.m - b.m) < 1e-9) return null; const x = (b.b - a.b) / (a.m - b.m); return [x, a.m * x + a.b];
}
// أعداد نص الخيار (أرقام عربية، سالب، كسور \frac)
function gNums(s) {
  const t = mfix(s).replace(/[٠-٩]/g, (d) => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]).replace(/٫/g, '.').replace(/−/g, '-');
  const out = []; const re = /(-?)\s*\\frac\{(-?\d+(?:\.\d+)?)\}\{(-?\d+(?:\.\d+)?)\}|(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)|(-?\d+(?:\.\d+)?)/g; let m;
  while ((m = re.exec(t))) { if (m[2] != null) out.push((m[1] ? -1 : 1) * (+m[2] / +m[3])); else if (m[4] != null) out.push(+m[4] / +m[5]); else out.push(+m[6]); }
  return out;
}
const near = (a, b) => Math.abs(a - b) < 1e-6;
// التحقق الآلي: يعيد رقم الخيار الصحيح محسوباً، أو null إن لم ينطبق، أو -1 إن لم يوجد خيار صحيح
function gVerify(it) {
  if (it.kind !== 'mcq' || !it.verify) return null;
  const opts = it.options;
  if (it.verify === 'function' || it.verify === 'notfunction') {
    if (!it.og || it.og.length !== 4 || it.og.some((g) => !g)) return null;
    const f = it.og.map(gIsFunction); const want = it.verify === 'function';
    const hits = f.map((v, j) => (v === want ? j : -1)).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  const S = it.g && it.g.type !== 'plane' && it.g.type !== 'numberline' ? gStats(it.g) : null;
  if (S && ['mean', 'median', 'mode', 'range', 'max', 'min', 'total', 'count', 'maxcat', 'mincat'].includes(it.verify)) {
    if (it.verify === 'maxcat' || it.verify === 'mincat') { // اسم الفئة الأكبر/الأصغر في الأعمدة
      if (!it.g.cats) return null; const target = it.verify === 'maxcat' ? S.max : S.min; const cs = it.g.cats.filter((_, i) => it.g.vals[i] === target);
      if (cs.length !== 1) return -1; const hits = opts.map((o, j) => (mfix(o).replace(/\s+/g, '') === mfix(cs[0]).replace(/\s+/g, '') ? j : -1)).filter((j) => j >= 0); return hits.length === 1 ? hits[0] : -1;
    }
    const want = it.verify === 'mode' ? S.mode : [S[it.verify]]; if (!want.length) return -1;
    const hits = opts.map((o, j) => { const n = gNums(o); return n.length >= 1 && n.length === want.length && want.every((w) => n.some((x) => near(x, w))) ? j : -1; }).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  const L = gLines(it.g);
  if (it.verify === 'intersection' && L.length >= 2) {
    const p = gIntersect(L[0], L[1]); if (!p) return -1;
    const hits = opts.map((o, j) => { const n = gNums(o); return n.length >= 2 && near(n[0], p[0]) && near(n[1], p[1]) ? j : -1; }).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  if (it.verify === 'slope' && L.length >= 1) {
    if (L[0].k === 'vline') { const j = opts.findIndex((o) => /غير معر/.test(o)); return j; }
    const hits = opts.map((o, j) => { const n = gNums(o); return n.length === 1 && near(n[0], L[0].m) ? j : -1; }).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  if (it.verify === 'count' && L.length >= 2) {
    const a = L[0]; const b = L[1]; const p = gIntersect(a, b);
    const same = (a.k === 'line' && b.k === 'line' && near(a.m, b.m) && near(a.b, b.b)) || (a.k === 'vline' && b.k === 'vline' && near(a.x, b.x));
    const key = same ? /لا ?نهائي/ : p ? /واحد/ : /لا يوجد|ليس له|Ø/;
    const hits = opts.map((o, j) => (key.test(o) ? j : -1)).filter((j) => j >= 0);
    return hits.length === 1 ? hits[0] : -1;
  }
  return null;
}
function gApplyVerify(it) {
  const v = gVerify(it); if (v == null) return;
  if (v < 0) { it.warn = true; it.why = 'راجِع هذه الفقرة: لا يطابق أي خيار ما يُظهره الرسم'; return; }
  if (it.ans !== v) { it.ans = v; it.fixed = true; }
  it.gok = true; if (/الرسم/.test(it.why || '')) { it.warn = false; it.why = ''; }
}

// ----- الرسم (SVG) -----
function gSVG(g, opt = {}) {
  if (!g) return '';
  if (g.type === 'numberline') return gNumberLineSVG(g, opt);
  if (g.type === 'shape' || g.type === 'tframe' || g.type === 'pnl') return gP1SVG(g);
  if (['fcirc', 'fbar', 'fgrid', 'angle', 'tri3', 'poly', 'rtri', 'apair', 'solid', 'stem', 'box', 'parr', 'pv', 'rline', 'bmodel'].includes(g.type)) return gGeoSVG(g);
  if (g.type === 'objs' || g.type === 'blocks') return gObjSVG(g, opt);
  if (g.type === 'bar' || g.type === 'linechart') return gChartSVG(g, opt);
  if (g.type === 'dotplot') return gDotSVG(g, opt);
  if (g.type === 'pie') return gPieSVG(g, opt);
  if (g.type === 'tally') return gTallySVG(g, opt);
  const [x0, x1, y0, y1] = g.range; const W = Math.round((opt.w || 170) * 1.15); const u = W / (x1 - x0 + 1); const H = u * (y1 - y0 + 1);
  const X = (x) => (x - x0 + 0.5) * u; const Y = (y) => (y1 - y + 0.5) * u;
  const inb = (x, y) => x >= x0 - 0.5 - 1e-9 && x <= x1 + 0.5 + 1e-9 && y >= y0 - 0.5 - 1e-9 && y <= y1 + 0.5 + 1e-9;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  for (let x = x0; x <= x1; x++) s += `<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}" stroke="#c3c8cf" stroke-width="0.8"/>`;
  for (let y = y0; y <= y1; y++) s += `<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}" stroke="#c3c8cf" stroke-width="0.8"/>`;
  const ah = (xa, ya, xb, yb, col, sz = 7) => { const a = Math.atan2(yb - ya, xb - xa); const p1 = [xb - sz * Math.cos(a - 0.45), yb - sz * Math.sin(a - 0.45)]; const p2 = [xb - sz * Math.cos(a + 0.45), yb - sz * Math.sin(a + 0.45)]; return `<path d="M${xb} ${yb} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]}Z" fill="${col}"/>`; };
  s += `<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="#222" stroke-width="1.3"/>${ah(W - 8, Y(0), W, Y(0), '#222', 6)}${ah(8, Y(0), 0, Y(0), '#222', 6)}`;
  s += `<line x1="${X(0)}" y1="${H}" x2="${X(0)}" y2="0" stroke="#222" stroke-width="1.3"/>${ah(X(0), 8, X(0), 0, '#222', 6)}${ah(X(0), H - 8, X(0), H, '#222', 6)}`;
  s += `<text x="${W - 4}" y="${Y(0) - 5}" font-size="11" text-anchor="end" font-family="Arial">س</text><text x="${X(0) - 4}" y="11" font-size="11" text-anchor="end" font-family="Arial">ص</text><text x="${X(0) - 3}" y="${Y(0) + 12}" font-size="10" text-anchor="end" font-family="Arial">م</text>`;
  { const st = Math.max(1, Math.ceil((x1 - x0 + 1) / 10)); const tk = (t, x, y, an) => `<text x="${x}" y="${y}" font-size="${Math.max(8, Math.min(10.5, u * 0.62)).toFixed(1)}" fill="#333" text-anchor="${an}" font-family="Arial" stroke="#fff" stroke-width="2.6" paint-order="stroke" style="direction:ltr;unicode-bidi:isolate">${t}</text>`;
    for (let x = x0; x <= x1; x++) if (x !== 0 && x % st === 0) s += tk(x < 0 ? '\u2212' + (-x) : x, X(x), Y(0) + 11, 'middle');
    for (let y = y0; y <= y1; y++) if (y !== 0 && y % st === 0) s += tk(y < 0 ? '\u2212' + (-y) : y, X(0) - 3, Y(y) + 3.5, 'end'); }
  // منحنى من دالة: نقاط داخل الإطار، يُقطع عند الخروج، وسهم في كل طرف يخرج من الإطار
  const curve = (f, col) => {
    let out = ''; let seg = []; const N = 240; const flush = () => { if (seg.length > 1) { out += `<polyline points="${seg.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2"/>`; const a = seg[0]; const b = seg[1]; const c = seg[seg.length - 2]; const d = seg[seg.length - 1]; out += ah(b[0], b[1], a[0], a[1], col) + ah(c[0], c[1], d[0], d[1], col); } seg = []; };
    for (let i = 0; i <= N; i++) { const x = x0 - 0.5 + ((x1 - x0 + 1) * i) / N; const y = f(x); if (inb(x, y)) seg.push([X(x), Y(y)]); else flush(); }
    flush(); return out;
  };
  const dot = (x, y, col, open) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="${open ? '#fff' : col}" stroke="${col}" stroke-width="1.8"/>`;
  g.items.forEach((it, i) => {
    const col = GCOL[i % GCOL.length];
    if (it.k === 'line') s += curve((x) => it.m * x + it.b, col);
    else if (it.k === 'parab') s += curve((x) => it.a * x * x + it.b * x + it.c, col);
    else if (it.k === 'abs') s += curve((x) => it.a * Math.abs(x - it.h) + it.v, col);
    else if (it.k === 'vline') s += `<line x1="${X(it.x)}" y1="4" x2="${X(it.x)}" y2="${H - 4}" stroke="${col}" stroke-width="2.2"/>${ah(X(it.x), 12, X(it.x), 2, col)}${ah(X(it.x), H - 12, X(it.x), H - 2, col)}`;
    else if (it.k === 'ray') {
      const [px, py] = it.p; const [vx, vy] = it.v; let t = 0; while (t < 60 && inb(px + (t + 0.05) * vx, py + (t + 0.05) * vy)) t += 0.05;
      const ex = px + t * vx; const ey = py + t * vy;
      s += `<line x1="${X(px)}" y1="${Y(py)}" x2="${X(ex)}" y2="${Y(ey)}" stroke="${col}" stroke-width="2.2"/>${ah(X(px), Y(py), X(ex), Y(ey), col)}${dot(px, py, col, it.open)}`;
    } else if (it.k === 'seg') s += `<line x1="${X(it.p[0])}" y1="${Y(it.p[1])}" x2="${X(it.q[0])}" y2="${Y(it.q[1])}" stroke="${col}" stroke-width="2.2"/>${dot(it.p[0], it.p[1], col, it.op)}${dot(it.q[0], it.q[1], col, it.oq)}`;
    else if (it.k === 'pts') it.p.forEach((p) => { s += dot(p[0], p[1], col, false); if (it.lab) { const lx = X(p[0]) > W * 0.62 ? -6 : 6; s += `<text x="${X(p[0]) + lx}" y="${Y(p[1]) - 6}" font-size="10.5" font-weight="bold" font-family="Arial" text-anchor="${lx < 0 ? 'end' : 'start'}" fill="#111" stroke="#fff" stroke-width="3" paint-order="stroke" style="direction:ltr;unicode-bidi:isolate">(${p[0] < 0 ? '\u2212' + (-p[0]) : p[0]} , ${p[1] < 0 ? '\u2212' + (-p[1]) : p[1]})</text>`; } });
    else if (it.k === 'circle') s += `<circle cx="${X(it.c[0])}" cy="${Y(it.c[1])}" r="${it.r * u}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H.toFixed(1)}" viewBox="0 0 ${W} ${H.toFixed(1)}" style="direction:ltr">${s}</svg>`;
}
function gNumberLineSVG(g, opt = {}) {
  const [a, b] = g.range; const W = opt.w || 420; const u = (W - 40) / (b - a); const X = (x) => 20 + (x - a) * u; const col = '#d1342b';
  let s = `<rect x="0" y="0" width="${W}" height="50" fill="#fff"/><line x1="4" y1="22" x2="${W - 4}" y2="22" stroke="#000" stroke-width="1.3"/><path d="M4 22 l8 -4 v8z M${W - 4} 22 l-8 -4 v8z"/>`;
  const lst = u < 12 ? 2 : u < 20 ? 2 : 1; const fs = u < 14 ? 9.5 : 12; for (let x = a; x <= b; x++) s += `<line x1="${X(x)}" y1="16" x2="${X(x)}" y2="28" stroke="#000"/>` + ((x - a) % lst === 0 ? `<text x="${X(x)}" y="44" font-size="${fs}" text-anchor="middle" font-family="Arial" style="direction:ltr;unicode-bidi:isolate">${x < 0 ? '−' + ARD(-x) : ARD(x)}</text>` : '');
  (g.sol || []).forEach((r) => {
    const xa = r.a == null ? 6 : X(r.a); const xb = r.b == null ? W - 6 : X(r.b);
    s += `<line x1="${xa}" y1="22" x2="${xb}" y2="22" stroke="${col}" stroke-width="5"/>`;
    if (r.a == null) s += `<path d="M2 22 l11 -6 v12z" fill="${col}"/>`; else s += `<circle cx="${xa}" cy="22" r="5.5" fill="${r.ca ? col : '#fff'}" stroke="${col}" stroke-width="2.2"/>`;
    if (r.b == null) s += `<path d="M${W - 2} 22 l-11 -6 v12z" fill="${col}"/>`; else s += `<circle cx="${xb}" cy="22" r="5.5" fill="${r.cb ? col : '#fff'}" stroke="${col}" stroke-width="2.2"/>`;
  });
  (g.pts || []).forEach((p) => { s += `<circle cx="${X(p.x)}" cy="22" r="5" fill="${p.c ? col : '#fff'}" stroke="${col}" stroke-width="2.2"/>`; });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="50" viewBox="0 0 ${W} 50" style="direction:ltr;max-width:100%">${s}</svg>`;
}

// تدريج مناسب للمحور الرأسي (١ ، ٢ ، ٥ ، ١٠ …)
function gStep(max) { const r = max / 6; const p = 10 ** Math.floor(Math.log10(Math.max(r, 1e-9))); for (const m of [1, 2, 5, 10]) if (m * p >= r) return m * p; return 10 * p; }
const gT = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 10}" font-family="Arial" text-anchor="${o.a || 'middle'}"${o.b ? ' font-weight="700"' : ''}${o.rot ? ` transform="rotate(-90 ${x} ${y})"` : ''} direction="rtl">${esc(String(t))}</text>`;
function gChartSVG(g, opt = {}) {
  const W = opt.w || 300; const H = Math.round(W * 0.62); const L = 40; const R = 8; const T = g.title ? 22 : 10; const B = 40;
  const max = Math.max(...g.vals, 1); const st = gStep(max); const top = Math.ceil(max / st) * st || st;
  const pw = W - L - R; const ph = H - T - B; const n = g.cats.length; const bw = pw / n; const Y = (v) => T + ph - (v / top) * ph; const X = (i) => L + bw * (i + 0.5);
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  if (g.title) s += gT(W / 2, 14, g.title, { fs: 11, b: 1 });
  for (let v = 0; v <= top + 1e-9; v += st) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="#d5d8dc" stroke-width=".7"/>${gT(L - 4, Y(v) + 3.5, ARD(+v.toFixed(2)).replace('.', '٫'), { a: 'end', fs: 9 })}`;
  s += `<line x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}" stroke="#222" stroke-width="1.2"/><line x1="${L}" y1="${T + ph}" x2="${W - R}" y2="${T + ph}" stroke="#222" stroke-width="1.2"/>`;
  if (g.type === 'bar') g.vals.forEach((v, i) => { s += `<rect x="${X(i) - bw * 0.3}" y="${Y(v)}" width="${bw * 0.6}" height="${T + ph - Y(v)}" fill="${GCOL[0]}" stroke="#174f96" stroke-width=".8"/>`; });
  else { s += `<polyline points="${g.vals.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="${GCOL[1]}" stroke-width="2"/>`; g.vals.forEach((v, i) => { s += `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="${GCOL[1]}"/>`; }); }
  g.cats.forEach((c, i) => { s += gT(X(i), T + ph + 12, c, { fs: n > 6 ? 8 : 9 }); });
  if (g.xlabel) s += gT(L + pw / 2, H - 6, g.xlabel, { fs: 9.5, b: 1 });
  if (g.ylabel) s += gT(10, T + ph / 2, g.ylabel, { fs: 9.5, b: 1, rot: 1 });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr">${s}</svg>`;
}
function gDotSVG(g, opt = {}) {
  const [a, b] = g.range; const cnt = {}; g.data.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; });
  const mx = Math.max(...Object.values(cnt)); const W = opt.w || 320; const u = (W - 30) / (b - a); const base = (g.title ? 22 : 8) + mx * 12 + 6; const H = base + 28; const X = (x) => 15 + (x - a) * u;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  if (g.title) s += gT(W / 2, 14, g.title, { fs: 11, b: 1 });
  s += `<line x1="4" y1="${base}" x2="${W - 4}" y2="${base}" stroke="#000" stroke-width="1.2"/>`;
  for (let x = a; x <= b; x++) s += `<line x1="${X(x)}" y1="${base - 4}" x2="${X(x)}" y2="${base + 4}" stroke="#000"/>${gT(X(x), base + 17, x < 0 ? '−' + ARD(-x) : ARD(x), { fs: 9.5 })}`;
  Object.entries(cnt).forEach(([v, c]) => { for (let k = 0; k < c; k++) s += gT(X(+v), base - 6 - k * 12, '×', { fs: 13, b: 1 }); });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr">${s}</svg>`;
}
// التمثيل بالقطاعات الدائرية: قطاعات ملونة يبدأ أولها من الأعلى مع اتجاه عقارب الساعة، واسم كل فئة داخل قطاعه أو بجانبه
const PIECOL = ['#7fb3e6', '#f2a96b', '#8fd19e', '#e88b8b', '#c7a8e8', '#f3d77a'];
function gFrac(v, t) { // كسر بسيط إن أمكن (½ ، ¼ ، ⅓ …)
  const g = (a, b) => (b ? g(b, a % b) : a); if (!Number.isInteger(v) || !Number.isInteger(t)) return '';
  const d = g(v, t); return t / d <= 12 ? `${ARD(v / d)}/${ARD(t / d)}` : '';
}
function gPieSVG(g, opt = {}) {
  const W = opt.w || 260; const T = g.title ? 22 : 6; const R = Math.min(W / 2 - 46, 92); const cx = W / 2; const cy = T + R + 8; const H = cy + R + 10;
  const tot = g.vals.reduce((a, b) => a + b, 0); let a0 = -Math.PI / 2;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`; if (g.title) s += gT(W / 2, 14, g.title, { fs: 11, b: 1 });
  const labs = [];
  g.vals.forEach((v, i) => {
    const a1 = a0 + (2 * Math.PI * v) / tot; const big = a1 - a0 > Math.PI ? 1 : 0; const P = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = P(a0, R); const [x1, y1] = P(a1, R);
    s += g.vals.length === 1 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${PIECOL[0]}" stroke="#333"/>` : `<path d="M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 ${big} 1 ${x1} ${y1} Z" fill="${PIECOL[i % 6]}" stroke="#333" stroke-width="1.1"/>`;
    const am = (a0 + a1) / 2; const small = a1 - a0 < 0.55; const [lx, ly0] = P(am, small ? R + 14 : R * 0.56); const ly = ly0 - (g.show === 'frac' && !small ? 6 : 0);
    const extra = g.show === 'pct' ? ARD(Math.round((100 * v) / tot)) + '٪' : g.show === 'frac' ? gFrac(v, tot) : g.show === 'val' ? ARD(v) : '';
    const an = small ? (Math.cos(am) >= 0 ? 'start' : 'end') : 'middle';
    let ex = '';
    if (extra && extra.includes('/')) { // كسر عمودي: البسط فوق المقام
      const [nu, de] = extra.split('/'); const fx = an === 'middle' ? lx : an === 'start' ? lx + 6 : lx - 6;
      ex = gT(fx, ly + 10, nu, { fs: 9.5 }) + `<line x1="${fx - 6}" y1="${ly + 13}" x2="${fx + 6}" y2="${ly + 13}" stroke="#000" stroke-width="1"/>` + gT(fx, ly + 23, de, { fs: 9.5 });
    } else if (extra) ex = gT(lx, ly + 11, extra, { fs: 9.5, a: an });
    labs.push(gT(lx, ly + (extra ? -1 : 3.5), g.cats[i], { fs: 9.5, b: 1, a: an }) + ex);
    a0 = a1;
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H.toFixed(1)}" viewBox="0 0 ${W} ${H.toFixed(1)}" style="direction:ltr">${s}${labs.join('')}</svg>`;
}
// جدول الإشارات: عمود الفئات يميناً، والإشارات يساراً في حزم من ٥ (أربعة خطوط يقطعها خط مائل)
function gTallySVG(g, opt = {}) {
  const W = opt.w || 240; const rh = 26; const T = g.title ? 20 : 0; const H = T + rh * (g.cats.length + 1) + 2; const cw = W * 0.42; const x0 = W - cw;
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`; if (g.title) s += gT(W / 2, 13, g.title, { fs: 10.5, b: 1 });
  s += `<rect x="1" y="${T + 1}" width="${W - 2}" height="${rh}" fill="#d9d9d9"/>`;
  for (let r = 0; r <= g.cats.length + 1; r++) s += `<line x1="1" y1="${T + 1 + r * rh}" x2="${W - 1}" y2="${T + 1 + r * rh}" stroke="#000" stroke-width="1"/>`;
  s += `<line x1="1" y1="${T + 1}" x2="1" y2="${H - 1}" stroke="#000"/><line x1="${W - 1}" y1="${T + 1}" x2="${W - 1}" y2="${H - 1}" stroke="#000"/><line x1="${x0}" y1="${T + 1}" x2="${x0}" y2="${H - 1}" stroke="#000"/>`;
  s += gT(x0 + cw / 2, T + rh * 0.68, g.head, { fs: 10, b: 1 }) + gT(x0 / 2, T + rh * 0.68, 'الإشارات', { fs: 10, b: 1 });
  g.cats.forEach((c, i) => {
    const y = T + 1 + rh * (i + 1); s += gT(x0 + cw / 2, y + rh * 0.66, c, { fs: 10 });
    let x = x0 - 10; let n = g.vals[i];
    while (n > 0) { const k = Math.min(5, n); const bars = Math.min(4, k); for (let j = 0; j < bars; j++) s += `<line x1="${x - j * 5}" y1="${y + 5}" x2="${x - j * 5}" y2="${y + rh - 5}" stroke="#000" stroke-width="1.4"/>`; if (k === 5) s += `<line x1="${x + 2}" y1="${y + rh - 7}" x2="${x - 17}" y2="${y + 7}" stroke="#000" stroke-width="1.4"/>`; x -= 28; n -= k; }
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr">${s}</svg>`;
}
// إحصاءات من الرسم للتحقق الآلي
function gStats(g) {
  const d = g.type === 'dotplot' ? g.data.slice() : g.vals ? g.vals.slice() : null; if (!d || !d.length) return null;
  const so = d.slice().sort((x, y) => x - y); const n = so.length; const sum = so.reduce((x, y) => x + y, 0);
  const cnt = {}; so.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; }); const mc = Math.max(...Object.values(cnt));
  return { mean: sum / n, median: n % 2 ? so[(n - 1) / 2] : (so[n / 2 - 1] + so[n / 2]) / 2, mode: mc > 1 ? Object.keys(cnt).filter((k) => cnt[k] === mc).map(Number) : [], range: so[n - 1] - so[0], max: so[n - 1], min: so[0], total: sum, count: n };
}
// للـ Word: SVG ← PNG
const GPNG = new Map();
// رسم العلوم بأرقامه ← صورة JPEG لملف Word
const SCPNG = new Map();
function scDiagPNG(svg) {
  if (!svg || SCPNG.has(svg)) return Promise.resolve(SCPNG.get(svg));
  return bwInSvg(svg).then((sv) => new Promise((res) => {
    const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/); const w = +m[1]; const h = +m[2];
    const im = new Image(); im.onload = () => { const s = 2; const cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); const r = { data: b64u8(cv.toDataURL('image/jpeg', 0.9)), w, h }; SCPNG.set(svg, r); res(r); };
    im.onerror = () => res(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv);
  }));
}
function gPNG(svg) {
  if (GPNG.has(svg)) return Promise.resolve(GPNG.get(svg));
  return new Promise((res) => {
    const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/); const w = +m[1]; const h = +m[2];
    const im = new Image(); im.onload = () => { const s = 4; const cv = document.createElement('canvas'); cv.width = w * s; cv.height = h * s; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); const r = { data: b64u8(bwCv(cv).toDataURL('image/png')), w, h }; GPNG.set(svg, r); res(r); };
    im.onerror = () => res(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

// ===================== الصفوف الأولية (الأول والثاني الابتدائي) =====================
// قالب الصفوف الأولية: السؤال الأول ١٥ اختيار (دائرة حول الإجابة) · الثاني ٣ صح وخطأ · الثالث أكمل ·
// الرابع والخامس جمع وطرح رأسي (تولّدها الأداة وتحسب إجابتها) · السادس مسألة لفظية (درجتان). المجموع ٤٠.
const isPrimP = (p) => /^p\d/.test((p && p.mgrade) || '');
const isPrimF = (f) => !!f && f.subj === 'math' && isPrimP(f.meta);
const isPrim = () => (EXAM ? isPrimF(EXAM) : isPrimP(prefs()) && prefs().subject === 'math');
const P_ADD = /جمع/; const P_SUB = /طرح/;
function mathBlueprintP(chs, p) {
  const cells = mathCells(chs, perTot(p));
  const toks = []; cells.forEach((x) => { for (let i = 0; i < x.v; i++) toks.push({ ci: x.ci, lv: x.lv }); });
  const chTxt = (ci) => chs[ci].title + ' ' + chs[ci].lessons.map((l) => l.name).join(' ');
  const addCh = chs.map((c, ci) => ci).filter((ci) => P_ADD.test(chs[ci].title) && !P_SUB.test(chs[ci].title));
  const subCh = chs.map((c, ci) => ci).filter((ci) => P_SUB.test(chs[ci].title));
  const take = (filter, n = 1) => { const out = []; for (const lv of ['ت', 'س', 'م']) for (const t of toks) { if (out.length >= n) break; if (!t.used && t.lv === lv && filter(t)) { t.used = true; out.push(t); } } return out; };
  // الجمع والطرح الرأسي: من درجات فصول الجمع والطرح نفسها (درجتان لكل فقرة)، حتى ٤ لكل منهما
  const cap = (list) => toks.filter((t) => list.includes(t.ci)).length;
  const PM = !!perOf(p); let nAdd = Math.min(PM ? 1 : 4, Math.floor(cap(addCh) / 2)); let nSub = Math.min(PM ? 1 : 4, Math.floor(cap(subCh) / 2));
  const calc = [];
  const mkCalc = (op, ci) => { const ts = take((t) => t.ci === ci, 2); return ts.length === 2 ? { kind: 'calc', op, ci, lv: ts[0].lv, mk: 2 } : null; };
  for (let i = 0; i < nAdd; i++) { const c = mkCalc('+', addCh[i % addCh.length]); if (c) calc.push(c); }
  for (let i = 0; i < nSub; i++) { const c = mkCalc('-', subCh[i % subCh.length]); if (c) calc.push(c); }
  // المسألة اللفظية: درجتان، يُفضَّل من فصل جمع أو طرح
  const wf = [...addCh, ...subCh]; let w = take((t) => wf.includes(t.ci), 2); if (w.length < 2) { w.forEach((t) => { t.used = false; }); w = take(() => true, 2); }
  const word = w.length === 2 ? [{ kind: 'word', ci: w[0].ci, lv: w.find((t) => t.lv === 'س') ? 'س' : w[0].lv, mk: 2 }] : [];
  // صح وخطأ (٣) من المعرفة، ثم الاختيار من متعدد (١٥)، والباقي «أكمل» بدرجتين
  const custom = isMcnt(p); const W = custom ? mcWof(p) : { mc: 1, tf: 1 }; const nTf = custom ? Math.round(+p.mtf * W.tf) : PM ? 2 : 3; const nMc = custom ? Math.round(+p.mmc * W.mc) : PM ? 8 : 15; let tf = take((t) => t.lv === 'م', nTf); if (tf.length < nTf) tf.push(...take(() => true, nTf - tf.length));
  tf = wfy(tf, W.tf);
  let mcq = []; const byCh = {}; toks.filter((t) => !t.used).forEach((t) => { (byCh[t.ci] = byCh[t.ci] || []).push(t); });
  while (mcq.length < nMc) { let added = false; for (const ci of Object.keys(byCh)) { if (mcq.length >= nMc) break; const t = byCh[ci].find((x) => !x.used); if (t) { t.used = true; mcq.push(t); added = true; } } if (!added) break; }
  const rest = toks.filter((t) => !t.used); const fill = [];
  while (rest.length >= 2) { const a = rest.shift(); let j = rest.findIndex((t) => t.ci === a.ci); if (j < 0) j = 0; const b = rest.splice(j, 1)[0]; fill.push({ kind: 'fill', ci: a.ci, lv: a.lv === 'م' ? b.lv : a.lv, mk: 2 }); }
  mcq = wfy(mcq, W.mc);
  if (rest.length) mcq.push(rest[0]); // لا يحدث عادة
  // الأهداف: بالتناوب على الدروس
  const queues = {};
  const queue = (ci, lv) => {
    const k = ci + lv; if (queues[k] && queues[k].length) return queues[k];
    const key = { 'م': 'k', 'ت': 'a', 'س': 'r' }[lv]; const ls = chs[ci].lessons.map((l, li) => divSort(shuffle(l[key].map((o) => ({ li, obj: o }))), chs[ci].n));
    const out = []; let more = true; while (more) { more = false; for (const L of shuffle(ls)) { const x = L.shift(); if (x) { out.push(x); more = true; } } }
    queues[k] = out; return out;
  };
  const objFor = (ci, lv, re) => {
    if (re) { const ls = chs[ci].lessons.map((l, li) => ({ l, li })).filter(({ l }) => re.test(l.name)); if (ls.length) { const { l, li } = ls[Math.floor(Math.random() * ls.length)]; return { li, obj: (l.a[0] || l.k[0] || l.name) }; } }
    for (const l2 of [lv, 'ت', 'م', 'س']) { const q = queue(ci, l2); if (q.length) return q.shift(); }
    return { li: 0, obj: chs[ci].title };
  };
  const mk = (kind) => (t) => {
    const c = chs[t.ci]; const re = t.kind === 'calc' ? (t.op === '+' ? /رأسي|إعادة التجميع|جمع عدد|جمع العشرات|جمع ثلاثة|جمع الأعداد/ : /طرح عدد|إعادة التجميع|طرح العشرات|الطرح بدون|طرح الأعداد|الأصفار/) : t.kind === 'word' ? /المسألة|جملة عددية|قصص/ : null;
    const o = objFor(t.ci, t.lv, re); const L = c.lessons[o.li] || {};
    return { kind: t.kind || kind, op: t.op, ci: t.ci, ch: c.n, chTitle: c.title, lesson: L.name || '', li: o.li, page: L.p || 0, ref: L.nt || '', lv: t.lv, obj: o.obj, mk: t.mk || 1 };
  };
  const byPos = (a, b) => a.ch - b.ch || a.li - b.li;
  const M = mcq.map(mk('mcq')).sort(byPos);
  const want = p.mgraphs == null ? 2 : +p.mgraphs; const G_RE = /الإشارات|بالصور|الأعمدة|البيانات|التمثيل/;
  const cand = shuffle(M.filter((it) => G_RE.test(it.obj + ' ' + it.lesson)));
  for (const it of cand) { if (M.filter((x) => x.graph).length >= want) break; it.graph = true; }
  // رسوم تولّدها الأداة (الأول: عدّ ومقارنة وجمع بالصور · الثاني: قطع القيمة المنزلية)
  const pg = p.mgrade; const free = () => M.filter((x) => !x.graph && !x.vis);
  const setVis = (kind, test, n) => { for (const it of shuffle(free().filter(test))) { if (n <= 0) break; it.vis = kind; n--; } };
  if (pg === 'p1') {
    const CN = (it) => /الأعداد حتى/.test(it.chTitle) && /الأعداد|قراءة|العدد/.test(it.lesson);
    const plan = [['count', CN], ['compare', (it) => /أكثر من|يساوي|مقارنة الأعداد/.test(it.lesson)], ['addpic', (it) => /الجمع/.test(it.chTitle) && /قصص|تمثيل|جمل|تكوين/.test(it.lesson)],
      ['shape', (it) => /المقارنة والتصنيف/.test(it.chTitle)], ['nline', (it) => /الأعداد حتى/.test(it.chTitle) && /ترتيب|الترتيبي|مقارنة|الأعداد/.test(it.lesson)], ['tframe', (it) => /الأعداد حتى|الجمع/.test(it.chTitle) && /تكوين|الأعداد/.test(it.lesson)]];
    const nv = PM ? 3 : 6; let have = 0;
    for (const [k, t] of shuffle(plan)) { if (have >= nv) break; const before = M.filter((x) => x.vis).length; setVis(k, t, 1); if (M.filter((x) => x.vis).length > before) have++; }
    if (have < nv) setVis('count', CN, nv - have);
    have = M.filter((x) => x.vis).length; if (have < nv) setVis('count', () => true, nv - have);
  } else if (pg === 'p3') {
    const nv = PM ? 2 : 4; let have = 0; const used = new Set();
    const plan = [['qarr', /الضرب|الشبكات/, /الضرب/], ['qgrp', /معنى الضرب|الضرب/, /الضرب/], ['qpv', /القيمة المنزلية/, /القيمة المنزلية/], ['qrnd', /التقريب/, /القيمة المنزلية/], ['qbar', /الجمع|الطرح|جمع|طرح/, /الجمع|الطرح/]];
    for (const pass of [0, 1]) for (const [k, reL, reC] of shuffle(plan)) { if (have >= nv) break; const c = shuffle(M.filter((x) => !x.graph && !x.vis && !used.has(x.ch + k) && (pass === 0 ? reL.test(x.lesson) : reC.test(x.chTitle)))); if (!c.length) continue; c[0].vis = k; used.add(c[0].ch + k); have++; }
  } else if (pg === 'p2') setVis('tens', (it) => /القيمة المنزلية/.test(it.chTitle) && /الآحاد|القيمة|قراءة|ترتيب|مقارنة/.test(it.lesson), PM ? 1 : 3);
  return {
    cells: cells.map((x) => ({ ch: chs[x.ci].n, lv: x.lv, req: x.req, act: x.act })),
    mcq: M, tf: tf.map(mk('tf')).sort(byPos),
    essay: [...fill.map(mk('fill')).sort(byPos), ...calc.map(mk('calc')), ...word.map(mk('word'))], custom,
  };
}
// الجمع والطرح الرأسي: الأداة تولّد الأعداد بنفسها حسب الصف والدرس، فالإجابة صحيحة دائماً
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function primCalc(spec, p, used) {
  const g1 = p.mgrade === 'p1'; const g3 = p.mgrade === 'p3'; const L = spec.lesson || '';
  let a; let b; let guard = 0;
  do {
    if (g3) { // الثالث: أعداد من رقمين أو ثلاثة أرقام مع إعادة التجميع، والطرح مع وجود الأصفار
      const three = /ثلاث|٣ أرقام|الأصفار/.test(L) || Math.random() < 0.6;
      if (spec.op === '+') { if (three) { a = rnd(105, 689); b = rnd(106, 999 - a); } else { a = rnd(15, 79); b = rnd(16, 99 - a > 16 ? 99 - a : 16); } }
      else if (/الأصفار/.test(L)) { a = rnd(2, 9) * 100 + (Math.random() < 0.5 ? 0 : rnd(1, 9)); b = rnd(101, a - 50); }
      else if (three) { a = rnd(300, 980); b = rnd(110, a - 60); }
      else { a = rnd(40, 98); b = rnd(12, a - 8); }
      guard++; continue;
    }
    if (spec.op === '+') {
      if (g1) { a = rnd(1, 9); b = rnd(0, Math.min(9, 12 - a)); }
      else if (/العشرات/.test(L)) { a = rnd(1, 7) * 10; b = rnd(1, 9 - a / 10) * 10; }
      else if (/ثلاثة/.test(L)) { a = rnd(11, 39); b = rnd(11, 39); }
      else if (/رقم واحد بإعادة/.test(L)) { a = rnd(1, 8) * 10 + rnd(2, 9); b = rnd(Math.max(2, 10 - (a % 10)), 9); }
      else if (/عددين مكونين من رقمين بإعادة|إعادة التجميع/.test(L)) { a = rnd(15, 69); b = rnd(15, 99 - a); }
      else { a = rnd(10, 88); b = Math.random() < 0.5 ? rnd(1, 9 - (a % 10) || 1) : rnd(10, 99 - a); }
      if (a + b > (g1 ? 12 : 99)) continue;
    } else {
      if (g1) { a = rnd(3, 12); b = rnd(0, a); }
      else if (/العشرات/.test(L)) { a = rnd(3, 9) * 10; b = rnd(1, a / 10 - 1) * 10; }
      else if (/رقم واحد/.test(L)) { a = rnd(21, 98); b = rnd(1, 9); }
      else if (/بدون/.test(L)) { const t = rnd(3, 9); const u = rnd(2, 9); a = t * 10 + u; b = rnd(1, t - 1) * 10 + rnd(0, u); }
      else { a = rnd(30, 98); b = rnd(11, a - 5); }
    }
    guard++;
  } while ((a < 0 || b < 0 || (spec.op === '-' && b > a) || used.has(a + spec.op + b)) && guard < 50);
  used.add(a + spec.op + b);
  return { ...spec, kind: 'calc', a, b, answer: spec.op === '+' ? a + b : a - b, gok: true, warn: false, why: '' };
}

// ===== رسوم الصفوف الأولية (الأول والثاني): أشياء للعدّ والمقارنة وقطع القيمة المنزلية — تُرسم بالكود فتطابق الإجابةُ الصورةَ دائماً =====
const OBJ_ICON = {
  apple: '<path d="M32 20c-8-6-22-2-22 14 0 14 10 26 18 26 3 0 3-2 4-2s1 2 4 2c8 0 18-12 18-26 0-16-14-20-22-14z" fill="#e53935"/><path d="M32 20c0-6 1-11 5-14" stroke="#6d4c41" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M36 14c6-6 14-4 14-4s-1 9-8 11c-4 1-6-1-6-7z" fill="#43a047"/><ellipse cx="22" cy="32" rx="4" ry="7" fill="#fff" opacity=".35"/>',
  banana: '<path d="M10 14c4 22 20 40 46 34-4 6-26 8-40-8C8 30 6 20 10 14z" fill="#fdd835" stroke="#c9a400" stroke-width="2"/><path d="M10 14l-2-5" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>',
  star: '<path d="M32 4l8 18 20 2-15 13 5 20-18-10-18 10 5-20L4 24l20-2z" fill="#ffc107" stroke="#e09f00" stroke-width="2" stroke-linejoin="round"/>',
  ball: '<circle cx="32" cy="32" r="26" fill="#1e88e5"/><path d="M8 24c14 6 34 6 48 0M8 42c14-6 34-6 48 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M32 6v52" stroke="#fff" stroke-width="3"/>',
  fish: '<path d="M6 32c12-18 30-18 40 0-10 18-28 18-40 0z" fill="#fb8c00"/><path d="M44 32l16-14v28z" fill="#ef6c00"/><circle cx="18" cy="28" r="3" fill="#fff"/><circle cx="18" cy="28" r="1.5" fill="#000"/>',
  flower: '<g fill="#ec407a"><circle cx="32" cy="14" r="10"/><circle cx="50" cy="28" r="10"/><circle cx="43" cy="49" r="10"/><circle cx="21" cy="49" r="10"/><circle cx="14" cy="28" r="10"/></g><circle cx="32" cy="34" r="9" fill="#ffd54f"/>',
  car: '<path d="M6 40v-8l8-2 8-12h20l10 12 6 2v8z" fill="#e53935"/><path d="M24 20h8v10H18zM36 20h6l6 10H36z" fill="#bbdefb"/><circle cx="20" cy="42" r="7" fill="#333"/><circle cx="46" cy="42" r="7" fill="#333"/><circle cx="20" cy="42" r="3" fill="#ccc"/><circle cx="46" cy="42" r="3" fill="#ccc"/>',
  balloon: '<path d="M32 4c-14 0-20 12-20 22s8 20 20 20 20-10 20-20S46 4 32 4z" fill="#8e24aa"/><path d="M32 46l-4 6h8z" fill="#8e24aa"/><path d="M32 52c-6 4 6 6 0 10" stroke="#666" stroke-width="2" fill="none"/><ellipse cx="22" cy="20" rx="4" ry="7" fill="#fff" opacity=".35"/>',
  pencil: '<path d="M10 54l4-12 32-32 8 8-32 32z" fill="#fdd835"/><path d="M46 10l8 8 4-4-8-8z" fill="#ec407a"/><path d="M10 54l4-12 8 8z" fill="#ffe0b2"/><path d="M10 54l2-6 4 4z" fill="#333"/>',
};
const OBJ_NAME = { apple: 'تفاحة', banana: 'موزة', star: 'نجمة', ball: 'كرة', fish: 'سمكة', flower: 'زهرة', car: 'سيارة', balloon: 'بالونة', pencil: 'قلم' };
function gP1SVG(g) {
  let s = ''; let W = 300; let H = 100;
  const wrap = () => `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
  if (g.type === 'shape') {
    W = 150; H = 110; const c = '#42a5f5'; const e = '#1565c0'; const k = `fill="${c}" stroke="${e}" stroke-width="3" stroke-linejoin="round"`;
    s = { circle: `<circle cx="75" cy="55" r="42" ${k}/>`, square: `<rect x="33" y="13" width="84" height="84" ${k}/>`, triangle: `<polygon points="75,10 123,100 27,100" ${k}/>`, rect: `<rect x="15" y="25" width="120" height="60" ${k}/>` }[g.shape];
    return wrap();
  }
  if (g.type === 'tframe') { // إطار العشرة: صفّان × ٥ خانات
    const cell = 30; const frames = g.frames; const gap = 16; W = frames.length * (5 * cell + 4) + (frames.length - 1) * gap + 12; H = 2 * cell + 16;
    frames.forEach((n, fi) => {
      const x0 = W - 6 - (fi + 1) * (5 * cell + 4) - fi * gap; s += `<rect x="${x0}" y="6" width="${5 * cell + 4}" height="${2 * cell + 4}" fill="#fff" stroke="#333" stroke-width="2"/>`;
      for (let i = 0; i < 10; i++) { const cx = x0 + 2 + (i % 5) * cell; const cy = 8 + Math.floor(i / 5) * cell; s += `<rect x="${cx}" y="${cy}" width="${cell}" height="${cell}" fill="none" stroke="#333" stroke-width="1.3"/>`; if (i < n) s += `<circle cx="${cx + cell / 2}" cy="${cy + cell / 2}" r="${cell / 2 - 5}" fill="#e53935"/>`; }
    });
    return wrap();
  }
  // pnl: خط أعداد من ٠ إلى max، والعدد المطلوب مخفي (سهم أحمر) أو ملوّن
  const mx = g.max; W = 300; H = 78; const x0 = 18; const dx = (W - 36) / mx; const y = 44;
  s += `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#333" stroke-width="2.5"/><polygon points="${W - 4},${y} ${W - 12},${y - 5} ${W - 12},${y + 5}" fill="#333"/>`;
  for (let i = 0; i <= mx; i++) { const x = x0 + i * dx; s += `<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${y + 7}" stroke="#333" stroke-width="2"/>`; const hid = g.mode === 'next' ? g.n + 1 : g.n; if (i !== hid && (mx <= 12 || i % 2 === 0 || i === g.n)) s += gT(x, y + 24, ARD(i), { fs: mx > 12 ? 12 : 14, b: i === g.n ? 1 : 0 }); }
  const xn = x0 + g.n * dx; s += `<line x1="${xn}" y1="6" x2="${xn}" y2="${y - 9}" stroke="#e53935" stroke-width="3"/><polygon points="${xn},${y - 4} ${xn - 6},${y - 15} ${xn + 6},${y - 15}" fill="#e53935"/>`;
  return wrap();
}
function gObjSVG(g, opt = {}) {
  const sz = g.sz || 34; const gp = 5; const per = g.per || 5; let s = ''; let x = 4; let H = 0;
  if (g.type === 'blocks') { // القيمة المنزلية: عشرات (أعمدة من ١٠ مربعات) وآحاد
    const u = 12; const rodH = u * 10; const tens = g.tens; const ones = g.ones;
    const W0 = Math.max(60, tens * (u + 8) + 24 + (ones ? Math.ceil(ones / 5) * (u + 4) + 10 : 0) + 8); H = rodH + 10;
    let xr = 6;
    for (let t = 0; t < tens; t++) { for (let j = 0; j < 10; j++) s += `<rect x="${xr}" y="${5 + j * u}" width="${u}" height="${u}" fill="#64b5f6" stroke="#1565c0" stroke-width="1"/>`; xr += u + 8; }
    xr += 16;
    for (let o = 0; o < ones; o++) { const c = Math.floor(o / 5); const r = o % 5; s += `<rect x="${xr + c * (u + 4)}" y="${5 + r * (u + 3)}" width="${u}" height="${u}" fill="#ffb74d" stroke="#e65100" stroke-width="1"/>`; }
    const W = opt.w ? Math.max(opt.w, W0) : W0;
    return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
  }
  const groups = g.groups; const boxes = groups.map((gr) => { const n = gr.n; const cols = Math.min(n, per); const rows = Math.max(1, Math.ceil(n / per)); return { cols, rows, w: cols * (sz + gp) + 8, h: rows * (sz + gp) + 8 }; });
  const gap = g.op ? 34 : 18; const maxH = Math.max(...boxes.map((b) => b.h)); const lab = g.labels ? 20 : 0; H = maxH + lab + 4;
  const W = boxes.reduce((a, b) => a + b.w, 0) + gap * (boxes.length - 1) + 8;
  x = W - 4; // المجموعة الأولى على اليمين (قراءة من اليمين إلى اليسار)
  groups.forEach((gr, gi) => {
    const b = boxes[gi]; x -= b.w; const y0 = 2 + (maxH - b.h) / 2; const ic = OBJ_ICON[gr.icon || g.icon];
    s += `<rect x="${x}" y="${y0}" width="${b.w}" height="${b.h}" rx="10" fill="#fff" stroke="#666" stroke-width="1.4"/>`;
    for (let i = 0; i < gr.n; i++) { const c = i % per; const r = Math.floor(i / per); s += `<g transform="translate(${x + 4 + c * (sz + gp) + gp / 2},${y0 + 4 + r * (sz + gp) + gp / 2}) scale(${sz / 64})">${ic}</g>`; }
    if (g.labels) s += gT(x + b.w / 2, maxH + 16, g.labels[gi], { fs: 13, b: 1 });
    if (gi < groups.length - 1) { if (g.op) s += gT(x - gap / 2, 2 + maxH / 2 + 8, g.op, { fs: 26, b: 1 }); x -= gap; }
  });
  return `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
}
// رسوم الأسئلة للصفوف الرابع–السادس: كسور مظللة · أشكال بأبعادها · زوايا (تولّدها الأداة فتطابق الإجابة الرسم)
function gGeoSVG(g) {
  let s = ''; let W = 150; let H = 130; const K = 'stroke="#1565c0" stroke-width="2.5" stroke-linejoin="round"'; const F = 'fill="#90caf9"'; const U = (n) => ARD(n) + ' سم';
  const wrap = () => `<svg class="mg" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="direction:ltr"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>`;
  const ra = (x, y, sz = 9, dx = 1, dy = 1) => `<path d="M${x + dx * sz} ${y} L${x + dx * sz} ${y + dy * sz} L${x} ${y + dy * sz}" fill="none" stroke="#333" stroke-width="1.5"/>`;
  if (g.type === 'fcirc') {
    W = 140; H = 140; const cx = 70; const cy = 70; const r = 58; const d = g.d;
    for (let i = 0; i < d; i++) { const a0 = -Math.PI / 2 + (2 * Math.PI * i) / d; const a1 = -Math.PI / 2 + (2 * Math.PI * (i + 1)) / d; const big = a1 - a0 > Math.PI ? 1 : 0; const pt = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; s += d === 1 ? '' : `<path d="M${cx} ${cy} L${pt(a0)} A${r} ${r} 0 ${big} 1 ${pt(a1)} Z" fill="${i < g.n ? '#64b5f6' : '#fff'}" stroke="#1565c0" stroke-width="2"/>`; }
    return wrap();
  }
  if (g.type === 'fbar') {
    W = 230; H = 60; const w = 210 / g.d;
    for (let i = 0; i < g.d; i++) s += `<rect x="${10 + i * w}" y="10" width="${w}" height="40" fill="${i < g.n ? '#64b5f6' : '#fff'}" stroke="#1565c0" stroke-width="2"/>`;
    return wrap();
  }
  if (g.type === 'fgrid') {
    W = 140; H = 140; const c = 12;
    for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10); const row = i % 10; s += `<rect x="${10 + col * c}" y="${10 + row * c}" width="${c}" height="${c}" fill="${i < g.n ? '#64b5f6' : '#fff'}" stroke="#78909c" stroke-width="1"/>`; }
    s += '<rect x="10" y="10" width="120" height="120" fill="none" stroke="#1565c0" stroke-width="2.5"/>';
    return wrap();
  }
  if (g.type === 'angle') {
    W = 200; H = 110; const vx = 100; const vy = 95; const th = (g.deg * Math.PI) / 180; const L = 90; const ex = vx + L * Math.cos(th); const ey = vy - L * Math.sin(th);
    s += `<line x1="${vx}" y1="${vy}" x2="${vx + L + 10}" y2="${vy}" stroke="#1565c0" stroke-width="3" stroke-linecap="round"/><line x1="${vx}" y1="${vy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#1565c0" stroke-width="3" stroke-linecap="round"/><circle cx="${vx}" cy="${vy}" r="3.5" fill="#1565c0"/>`;
    if (g.deg === 90) s += ra(vx, vy - 14, 14, 1, 1); else s += `<path d="M${vx + 26} ${vy} A26 26 0 0 0 ${(vx + 26 * Math.cos(th)).toFixed(1)} ${(vy - 26 * Math.sin(th)).toFixed(1)}" fill="none" stroke="#e53935" stroke-width="2.5"/>`;
    if (g.show) s += gT(vx + 46 * Math.cos(th / 2) + 4, vy - 46 * Math.sin(th / 2) + 4, ARD(g.deg) + '°', { fs: 13, b: 1 });
    return wrap();
  }
  if (g.type === 'tri3') {
    W = 210; H = 120; const a = (g.a * Math.PI) / 180; const b = (g.b * Math.PI) / 180; const AC = Math.sin(b) / Math.sin(a + b); const cx = AC * Math.cos(a); const cy = AC * Math.sin(a);
    const k = Math.min(170 / Math.max(1, cx), 90 / cy);
    const A = [20, 105]; const B = [20 + k, 105]; const C = [20 + cx * k, 105 - cy * k];
    s += `<polygon points="${A} ${B} ${C.map((v) => v.toFixed(1))}" fill="#e3f2fd" ${K}/>`;
    s += gT(A[0] + 22, A[1] - 6, ARD(g.a) + '°', { fs: 12, b: 1 }) + gT(B[0] - 22, B[1] - 6, ARD(g.b) + '°', { fs: 12, b: 1 }) + gT(C[0], C[1] + 22, '؟', { fs: 16, b: 1 });
    return wrap();
  }
  if (g.type === 'parr') { // مصفوفة: صفوف × أعمدة
    const c = 22; W = g.c * c + 24; H = g.r * c + 20;
    for (let i = 0; i < g.r; i++) for (let j = 0; j < g.c; j++) s += `<circle cx="${W - 12 - c / 2 - j * c}" cy="${10 + c / 2 + i * c}" r="7.5" fill="#e53935"/>`;
    s += `<rect x="4" y="3" width="${W - 8}" height="${H - 6}" rx="8" fill="none" stroke="#999" stroke-width="1.4"/>`;
    return wrap();
  }
  if (g.type === 'pv') { // قطع القيمة المنزلية: ألوف ومئات وعشرات وآحاد
    const defs = [['th', 28, 28, 3, '#1565c0', '#0d47a1', 1000], ['h', 22, 22, 3, '#42a5f5', '#1565c0', 100], ['t', 8, 26, 5, '#66bb6a', '#2e7d32', 10], ['o', 9, 9, 3, '#ffb74d', '#e65100', 1]]; let x = 0; const gp = 5; const cols = []; let maxH = 0;
    defs.forEach(([k, w, h, per, f, st]) => { const n = g[k]; if (!n) return; const cc = Math.min(n, per); const rr = Math.ceil(n / per); const bw = cc * (w + gp); const bh = rr * (h + gp); cols.push({ k, w, h, per, f, st, n, bw, bh }); maxH = Math.max(maxH, bh); x += bw + 18; });
    W = Math.max(300, x + 10); H = maxH + 70; let xr = W - 8;
    cols.forEach((c) => { xr -= c.bw; for (let i = 0; i < c.n; i++) { const cx = xr + (i % c.per) * (c.w + gp); const cy = 8 + Math.floor(i / c.per) * (c.h + gp); s += `<rect x="${cx}" y="${cy}" width="${c.w}" height="${c.h}" fill="${c.f}" stroke="${c.st}" stroke-width="1.3"/>`; } xr -= 18; });
    const lg = [['th', 1000, 16, 16], ['h', 100, 14, 14], ['t', 10, 6, 18], ['o', 1, 7, 7]]; let lx = W - 20;
    s += `<line x1="8" y1="${H - 50}" x2="${W - 8}" y2="${H - 50}" stroke="#ddd"/>`;
    lg.forEach(([k, v, w, h]) => { const d = defs.find((z) => z[0] === k); s += `<rect x="${lx - w}" y="${H - 42}" width="${w}" height="${h}" fill="${d[4]}" stroke="${d[5]}"/>` + gT(lx - w / 2 - 34, H - 30, ARD(v), { fs: 13, b: 1 }); lx -= 76; });
    return wrap();
  }
  if (g.type === 'rline') { // خط أعداد بعلامات (عشرات أو مئات) ونقطة بينها
    W = 300; H = 84; const t = g.ticks; const a = t[0]; const b = t[t.length - 1]; const X = (v) => 20 + ((v - a) / (b - a)) * 260; const y = 52;
    s += `<line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#333" stroke-width="2.5"/>`;
    t.forEach((v) => { s += `<line x1="${X(v)}" y1="${y - 7}" x2="${X(v)}" y2="${y + 7}" stroke="#333" stroke-width="2"/>` + gT(X(v), y + 24, ARD(v), { fs: 13, b: 1 }); });
    s += `<line x1="${X(g.n)}" y1="26" x2="${X(g.n)}" y2="${y - 6}" stroke="#e53935" stroke-width="2.5"/><polygon points="${X(g.n)},${y - 2} ${X(g.n) - 6},${y - 12} ${X(g.n) + 6},${y - 12}" fill="#e53935"/>` + gT(X(g.n), 18, ARD(g.n), { fs: 14, b: 1 });
    return wrap();
  }
  if (g.type === 'bmodel') { // نموذج شريطي: الكل وجزآن
    W = 250; H = 92; const wa = Math.max(40, Math.min(160, 210 * g.a / g.t)); const wb = 210 - wa; const lab = (k, v) => (g.unk === k ? '؟' : ARD(v));
    s += `<rect x="20" y="8" width="210" height="28" fill="#ffe0b2" stroke="#e65100" stroke-width="2"/>` + gT(125, 28, lab('t', g.t), { fs: 15, b: 1 });
    s += `<rect x="20" y="48" width="${wa}" height="28" fill="#bbdefb" stroke="#1565c0" stroke-width="2"/><rect x="${20 + wa}" y="48" width="${wb}" height="28" fill="#c8e6c9" stroke="#2e7d32" stroke-width="2"/>` + gT(20 + wa / 2, 68, lab('a', g.a), { fs: 15, b: 1 }) + gT(20 + wa + wb / 2, 68, lab('b', g.b), { fs: 15, b: 1 });
    return wrap();
  }
  if (g.type === 'rtri') { // مثلث قائم: الضلعان القائمان أ ، ب والوتر ج (المجهول ؟)
    W = 210; H = 130; const k = Math.min(140 / g.a, 85 / g.b); const x0 = 40; const y1 = 112; const B = [x0 + g.a * k, y1]; const C = [x0, y1 - g.b * k]; const lab = (key, v) => (g.unk === key ? '؟' : U(v));
    s += `<polygon points="${x0},${y1} ${B} ${C}" ${F} ${K}/>` + ra(x0, y1 - 11, 11, 1, 1) + gT((x0 + B[0]) / 2, y1 + 15, lab('a', g.a), { fs: 13, b: 1 }) + gT(x0 - 6, (y1 + C[1]) / 2 + 4, lab('b', g.b), { fs: 13, b: 1, a: 'start' }) + gT((B[0] + C[0]) / 2 + 8, (B[1] + C[1]) / 2 - 4, lab('c', g.c), { fs: 13, b: 1, a: 'end' });
    return wrap();
  }
  if (g.type === 'apair') { // زاويتان على مستقيم (متكاملتان) أو عند زاوية قائمة (متتامتان)
    W = 200; H = 115; const vx = 100; const vy = 100; const L = 85; const th = (g.a * Math.PI) / 180; const ex = vx + L * Math.cos(th); const ey = vy - L * Math.sin(th);
    const line = (x2, y2) => `<line x1="${vx}" y1="${vy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1565c0" stroke-width="3" stroke-linecap="round"/>`;
    s += line(vx + L, vy) + line(g.tot === 180 ? vx - L : vx, g.tot === 180 ? vy : vy - L) + line(ex, ey) + `<circle cx="${vx}" cy="${vy}" r="3.5" fill="#1565c0"/>`;
    if (g.tot === 90) s += ra(vx, vy - 14, 14, 1, 1);
    const mid1 = th / 2; const rest = ((g.tot * Math.PI) / 180 - th); const mid2 = th + rest / 2;
    s += gT(vx + 46 * Math.cos(mid1) + 4, vy - 46 * Math.sin(mid1) + 4, ARD(g.a) + '°', { fs: 12, b: 1 }) + gT(vx + 44 * Math.cos(mid2), vy - 44 * Math.sin(mid2) + 4, '؟', { fs: 16, b: 1 });
    return wrap();
  }
  if (g.type === 'solid') {
    W = 230; H = 150;
    if (g.shape === 'cyl') {
      const cx = 80; const rx = 48; const ry = 13; const top = 44; const hh = 78;
      s += `<path d="M${cx - rx} ${top} L${cx - rx} ${top + hh} A${rx} ${ry} 0 0 0 ${cx + rx} ${top + hh} L${cx + rx} ${top} Z" ${F} ${K}/><ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="#bbdefb" ${K}/><line x1="${cx}" y1="${top}" x2="${cx + rx}" y2="${top}" stroke="#e53935" stroke-width="2.5"/>`;
      s += gT(cx + 4, top - 18, 'نق = ' + U(g.r), { fs: 12, b: 1, a: 'end' }) + gT(cx + rx + 6, top + hh / 2 + 4, 'ع = ' + U(g.h), { fs: 12, b: 1, a: 'end' });
      return wrap();
    }
    const sx = Math.min(95 / g.l, 55 / g.h); const fw = g.l * sx; const fh = g.h * sx; const dx = 34; const dy = -24; const x0 = 42; const y0 = 150 - 22 - fh; // الأمام
    s += `<polygon points="${x0},${y0} ${x0 + fw},${y0} ${x0 + fw + dx},${y0 + dy} ${x0 + dx},${y0 + dy}" fill="#bbdefb" ${K}/><polygon points="${x0 + fw},${y0} ${x0 + fw + dx},${y0 + dy} ${x0 + fw + dx},${y0 + fh + dy} ${x0 + fw},${y0 + fh}" fill="#64b5f6" ${K}/><rect x="${x0}" y="${y0}" width="${fw}" height="${fh}" ${F} ${K}/>`;
    s += gT(x0 + fw / 2, y0 + fh + 15, 'الطول ' + U(g.l), { fs: 12, b: 1 }) + gT(x0 - 5, y0 + fh / 2 + 4, U(g.h), { fs: 12, b: 1, a: 'start' }) + gT(x0 + fw / 2 + dx / 2 + 30, y0 + dy - 6, 'العرض ' + U(g.w), { fs: 12, b: 1, a: 'end' });
    return wrap();
  }
  if (g.type === 'stem') {
    const rows = g.rows; W = 200; H = 30 + rows.length * 20 + 24; s += gT(100, 16, 'الساق | الورقة', { fs: 13, b: 1 });
    rows.forEach((r, i) => { const y = 40 + i * 20; s += gT(88, y, ARD(r.s), { fs: 14, b: 1, a: 'start' }) + `<line x1="94" y1="${y - 14}" x2="94" y2="${y + 5}" stroke="#333" stroke-width="2"/>` + r.l.map((lf, j) => gT(110 + j * 15, y, ARD(lf), { fs: 14 })).join(''); });
    s += gT(100, H - 6, `مفتاح: ${ARD(rows[0].s)} | ${ARD(rows[0].l[0])} تعني ${ARD(rows[0].s * 10 + rows[0].l[0])}`, { fs: 11 });
    return wrap();
  }
  if (g.type === 'box') {
    W = 270; H = 96; const mx = g.axis; const X = (v) => 15 + (v / mx) * 240; const y = 36;
    s += `<line x1="${X(0)}" y1="70" x2="${X(mx)}" y2="70" stroke="#222" stroke-width="1.6"/>`;
    for (let v = 0; v <= mx; v += 5) { s += `<line x1="${X(v)}" y1="${v % 10 ? 67 : 64}" x2="${X(v)}" y2="73" stroke="#222" stroke-width="1.4"/>`; if (v % 10 === 0) s += gT(X(v), 87, ARD(v), { fs: 11 }); }
    s += `<line x1="${X(g.min)}" y1="${y}" x2="${X(g.q1)}" y2="${y}" stroke="#1565c0" stroke-width="2.5"/><line x1="${X(g.q3)}" y1="${y}" x2="${X(g.max)}" y2="${y}" stroke="#1565c0" stroke-width="2.5"/><line x1="${X(g.min)}" y1="${y - 9}" x2="${X(g.min)}" y2="${y + 9}" stroke="#1565c0" stroke-width="2.5"/><line x1="${X(g.max)}" y1="${y - 9}" x2="${X(g.max)}" y2="${y + 9}" stroke="#1565c0" stroke-width="2.5"/>`;
    s += `<rect x="${X(g.q1)}" y="${y - 15}" width="${X(g.q3) - X(g.q1)}" height="30" fill="#bbdefb" ${K}/><line x1="${X(g.med)}" y1="${y - 15}" x2="${X(g.med)}" y2="${y + 15}" stroke="#e53935" stroke-width="3"/>`;
    return wrap();
  }
  // poly
  W = 210; H = 130; const a = g.a; const b = g.b || g.a;
  if (g.shape === 'circ') {
    s += `<circle cx="100" cy="62" r="48" ${F} ${K}/><line x1="100" y1="62" x2="148" y2="62" stroke="#e53935" stroke-width="2.5"/><circle cx="100" cy="62" r="3" fill="#333"/>${gT(124, 50, 'نق = ' + U(a), { fs: 12, b: 1 })}`;
    return wrap();
  }
  const sc = Math.min(150 / (g.shape === 'para' ? a * 1.3 : a), 80 / (b || 1)); const w = a * sc; const h = b * sc; const x0 = 25; const y0 = 14;
  if (g.shape === 'rect' || g.shape === 'square') {
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" ${F} ${K}/>` + gT(x0 + w / 2, y0 + h + 18, U(a), { fs: 13, b: 1 }) + gT(x0 + w + 6, y0 + h / 2 + 4, U(b), { fs: 13, b: 1, a: 'end' });
  } else if (g.shape === 'tri') {
    const ax = x0 + w * 0.35; s += `<polygon points="${x0},${y0 + h} ${x0 + w},${y0 + h} ${ax},${y0}" ${F} ${K}/><line x1="${ax}" y1="${y0}" x2="${ax}" y2="${y0 + h}" stroke="#e53935" stroke-width="2" stroke-dasharray="5 4"/>` + ra(ax, y0 + h - 10, 10, 1, 1) + gT(x0 + w / 2, y0 + h + 18, U(a), { fs: 13, b: 1 }) + gT(ax + 5, y0 + h / 2 + 4, U(b), { fs: 13, b: 1, a: 'end' });
  } else if (g.shape === 'trap') {
    const sc2 = Math.min(150 / g.a, 70 / g.h); const w1 = g.a * sc2; const w2 = g.b * sc2; const hh = g.h * sc2; const off = (w1 - w2) / 2 + 8; const yy = 24;
    s += `<polygon points="${x0},${yy + hh} ${x0 + w1},${yy + hh} ${x0 + off + w2},${yy} ${x0 + off},${yy}" ${F} ${K}/><line x1="${x0 + off}" y1="${yy}" x2="${x0 + off}" y2="${yy + hh}" stroke="#e53935" stroke-width="2" stroke-dasharray="5 4"/>` + ra(x0 + off, yy + hh - 10, 10, 1, 1) + gT(x0 + w1 / 2, yy + hh + 18, U(g.a), { fs: 13, b: 1 }) + gT(x0 + off + w2 / 2, yy - 6, U(g.b), { fs: 13, b: 1 }) + gT(x0 + off + 5, yy + hh / 2 + 4, U(g.h), { fs: 13, b: 1, a: 'end' });
  } else { // para
    const o = w * 0.28; s += `<polygon points="${x0 + o},${y0} ${x0 + o + w},${y0} ${x0 + w},${y0 + h} ${x0},${y0 + h}" ${F} ${K}/><line x1="${x0 + o}" y1="${y0}" x2="${x0 + o}" y2="${y0 + h}" stroke="#e53935" stroke-width="2" stroke-dasharray="5 4"/>` + ra(x0 + o, y0 + h - 10, 10, 1, 1) + gT(x0 + w / 2 + o / 2, y0 + h + 18, U(a), { fs: 13, b: 1 }) + gT(x0 + o + 5, y0 + h / 2 + 4, U(b), { fs: 13, b: 1, a: 'end' });
  }
  return wrap();
}
const visOpts = (v, cands, fmt, neg) => { const rp = (a) => a[Math.floor(Math.random() * a.length)]; const out = [v]; for (const c of shuffle(cands)) { if (out.length >= 4) break; if ((neg || c > 0) && !out.includes(c)) out.push(c); } let k = 1; while (out.length < 4) { const c = v + k++; if ((neg || c > 0) && !out.includes(c)) out.push(c); } const o = shuffle(out); void rp; return { opts: o.map(fmt), ans: o.indexOf(v) }; };
function geoVisItem(spec) {
  const kind = spec.vis; const rp = (a) => a[Math.floor(Math.random() * a.length)]; const title = (spec.chTitle || '') + ' ' + (spec.lesson || ''); const gr = spec.grade || '';
  let q; let opts; let ans; let g;
  if (kind === 'gfrac') {
    if (/المئوية/.test(title)) { const n = rnd(1, 19) * 5; g = { type: 'fgrid', n }; q = 'ما النسبة المئوية للجزء المظلل من الشبكة؟'; const r = visOpts(n, [100 - n, n + 5, n - 5, n + 10, n * 2, n / 2 | 0], (x) => ARD(x) + '٪'); opts = r.opts; ans = r.ans; }
    else if (/العشرية|الأعشار|الاجزاء من مئة|الأجزاء من مئة/.test(title)) {
      const hund = /مئة|المئوية|العشرية/.test(title) && !/الأعشار/.test(title); const dec = (v, d) => ARD((v / d).toFixed(d === 10 ? 1 : 2)).replace('.', '٫');
      if (hund) { const n = rnd(3, 97); g = { type: 'fgrid', n }; q = 'ما الكسر العشري الذي يمثله الجزء المظلل من الشبكة؟'; const r = visOpts(n, [100 - n, n + 10, n - 10, n + 1, n - 1, (n % 10) * 10 + (n / 10 | 0)], (x) => dec(x, 100)); opts = r.opts; ans = r.ans; }
      else { const n = rnd(1, 9); g = { type: 'fbar', n, d: 10 }; q = 'ما الكسر العشري الذي يمثله الجزء المظلل؟'; const r = visOpts(n, [10 - n, n + 1, n - 1, n + 2], (x) => dec(x, 10)); opts = r.opts; ans = r.ans; }
    } else {
      const d = rnd(3, 10); const n = rnd(1, d - 1); const circ = d <= 8 && Math.random() < 0.55; g = circ ? { type: 'fcirc', n, d } : { type: 'fbar', n, d };
      q = 'ما الكسر الذي يمثله الجزء المظلل في الصورة؟'; const fr = (a, b) => `\\frac{${ARD(a)}}{${ARD(b)}}`; const set = [fr(n, d)]; [fr(d - n, d), fr(n, d - 1 > n ? d - 1 : d + 1), fr(n + 1 < d ? n + 1 : n - 1 || 2, d), fr(n, d + 1), fr(d, n)].forEach((x) => { if (set.length < 4 && !set.includes(x)) set.push(x); });
      const o = shuffle(set); opts = o; ans = o.indexOf(fr(n, d));
    }
  } else if (kind === 'gperim') {
    const sq = Math.random() < 0.3; const a = rnd(3, 14); const b = sq ? a : rnd(2, 12); const v = 2 * (a + b); g = { type: 'poly', shape: sq ? 'square' : 'rect', a, b };
    q = sq ? 'ما محيط المربع في الصورة؟' : 'ما محيط المستطيل في الصورة؟'; const r = visOpts(v, [a * b, a + b, 2 * a + b, a + 2 * b, v + 2, v - 2, 4 * a], (x) => ARD(x) + ' سم'); opts = r.opts; ans = r.ans;
  } else if (kind === 'gcirc') {
    const rr = rnd(2, 10); const v = Math.round(6.28 * rr * 100); g = { type: 'poly', shape: 'circ', a: rr }; q = 'ما محيط الدائرة في الصورة؟ (π = ٣٫١٤)'; const f = (x) => ARD((x / 100).toFixed(2).replace(/\.?0+$/, '')).replace('.', '٫') + ' سم';
    const r = visOpts(v, [Math.round(3.14 * rr * 100), Math.round(3.14 * rr * rr * 100), Math.round(6.28 * rr * 100) + 628, Math.round(6.28 * (rr + 1) * 100)], f); opts = r.opts; ans = r.ans;
  } else if (kind === 'garea') {
    const tri = /^g6/.test(gr) ? rp(['tri', 'para']) : rp(['rect', 'square', 'rect']); const a = rnd(3, 14); let b = tri === 'square' ? a : rnd(2, 12);
    if (tri === 'tri' && (a * b) % 2) b += 1; const v = tri === 'tri' ? (a * b) / 2 : a * b; g = { type: 'poly', shape: tri, a, b };
    const nm = { tri: 'المثلث', para: 'متوازي الأضلاع', rect: 'المستطيل', square: 'المربع' }[tri]; q = `ما مساحة ${nm} في الصورة؟`;
    const r = visOpts(v, [a * b, tri === 'tri' ? a + b : 2 * (a + b), v + a, v - b, tri === 'tri' ? a * b : (a * b) / 2 | 0, 2 * (a + b)], (x) => ARD(x) + ' سم٢'); opts = r.opts; ans = r.ans;
  } else if (kind === 'gangle') {
    const T = { 'حادة': rnd(2, 8) * 10, 'قائمة': 90, 'منفرجة': rnd(11, 16) * 10, 'مستقيمة': 180 }; const k = rp(['حادة', 'قائمة', 'منفرجة', 'حادة', 'منفرجة']); g = { type: 'angle', deg: T[k], show: false };
    q = 'ما نوع الزاوية في الصورة؟'; const o = ['حادة', 'قائمة', 'منفرجة', 'مستقيمة']; opts = o; ans = o.indexOf(k);
  } else { // gtri
    const a = rnd(3, 11) * 5; const b = rnd(3, 11) * 5; const v = 180 - a - b; g = { type: 'tri3', a, b }; q = 'ما قياس الزاوية المجهولة (؟) في المثلث؟'; const r = visOpts(v, [a + b, 90 - a, 180 - a, 180 - b, v + 10, v - 10, v + 5], (x) => ARD(x) + '°'); opts = r.opts; ans = r.ans;
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
// رسوم المتوسط: مثلث قائم · مساحات · زوايا · حجوم · ساق وورقة · صندوق · ميل · نظام · قطع مكافئ · نقطة
function mVisItem(spec) {
  const kind = spec.vis; const rp = (a) => a[Math.floor(Math.random() * a.length)]; const title = spec.lesson || '';
  const sg = (v) => (v < 0 ? '-' : '') + ARD(Math.abs(v)); const dec = (x) => ARD((x / 100).toFixed(2).replace(/\.?0+$/, '')).replace('.', '٫');
  const pair = (a, b) => `( ${sg(a)} ، ${sg(b)} )`; let q; let opts; let ans; let g;
  if (kind === 'mpyth') {
    const T = rp([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [9, 40, 41], [12, 16, 20], [7, 24, 25]]); const [a, b, c] = Math.random() < 0.5 ? T : [T[1], T[0], T[2]]; const unk = rp(['c', 'c', 'a', 'b']);
    g = { type: 'rtri', a, b, c, unk }; const v = { a, b, c }[unk]; q = unk === 'c' ? 'ما طول الوتر (؟) في المثلث القائم الزاوية؟' : 'ما طول الضلع المجهول (؟) في المثلث القائم الزاوية؟';
    const r = visOpts(v, [a + b, Math.abs(a - b), v + 1, v - 1, a * a + b * b, c - 1], (x) => ARD(x) + ' سم'); opts = r.opts; ans = r.ans;
  } else if (kind === 'marea') {
    const t = /شبة|المنحرف/.test(title) ? 'trap' : /مساحة الدائرة/.test(title) ? 'circA' : /محيط الدائرة/.test(title) ? 'circP' : /المثلث/.test(title) ? 'tri' : rp(['trap', 'circA', 'tri']);
    if (t === 'trap') { const a = rnd(8, 16); const b = rnd(3, a - 2); let h = rnd(3, 10); if (((a + b) * h) % 2) h += 1; const v = ((a + b) * h) / 2; g = { type: 'poly', shape: 'trap', a, b, h }; q = 'ما مساحة شبه المنحرف في الصورة؟'; const r = visOpts(v, [(a + b) * h, a * h, v + h, v - b, a + b + h], (x) => ARD(x) + ' سم٢'); opts = r.opts; ans = r.ans; }
    else if (t === 'tri') { const a = rnd(4, 16); let b = rnd(3, 12); if ((a * b) % 2) b += 1; const v = (a * b) / 2; g = { type: 'poly', shape: 'tri', a, b }; q = 'ما مساحة المثلث في الصورة؟'; const r = visOpts(v, [a * b, a + b, v + a, v - b], (x) => ARD(x) + ' سم٢'); opts = r.opts; ans = r.ans; }
    else { const rr = rnd(2, 10); const A = Math.round(314 * rr * rr); const P = Math.round(628 * rr); const circA = t === 'circA'; g = { type: 'poly', shape: 'circ', a: rr }; q = circA ? 'ما مساحة الدائرة في الصورة؟ (π = ٣٫١٤)' : 'ما محيط الدائرة في الصورة؟ (π = ٣٫١٤)'; const v = circA ? A : P; const r = visOpts(v, circA ? [P, Math.round(314 * rr), Math.round(314 * 2 * rr * rr), Math.round(314 * (rr + 1) * (rr + 1))] : [A, Math.round(314 * rr), Math.round(628 * (rr + 1)), Math.round(314 * rr * rr)], (x) => dec(x) + (circA ? ' سم٢' : ' سم')); opts = r.opts; ans = r.ans; }
  } else if (kind === 'mapair') {
    const tot = /المتتامة/.test(title) || (/العلاقات|المستقيمات/.test(title) && Math.random() < 0.4) ? 90 : 180; const a = tot === 90 ? rnd(2, 8) * 10 : rnd(3, 15) * 10; const v = tot - a; g = { type: 'apair', tot, a };
    q = tot === 90 ? 'ما قياس الزاوية المجهولة (؟) إذا كانت الزاويتان متتامتين؟' : 'ما قياس الزاوية المجهولة (؟) إذا كانت الزاويتان متكاملتين؟'; const r = visOpts(v, [a, tot === 90 ? 180 - a : 90 - a, v + 10, v - 10, 360 - a, 90 + a], (x) => ARD(x) + '°'); opts = r.opts; ans = r.ans;
  } else if (kind === 'msolid') {
    if (/الاسطوانة|الأسطوانة/.test(title) && Math.random() < 0.7 || Math.random() < 0.3) { const rr = rnd(2, 6); const h = rnd(3, 10); const v = Math.round(314 * rr * rr * h); g = { type: 'solid', shape: 'cyl', r: rr, h }; q = 'ما حجم الأسطوانة في الصورة؟ (π = ٣٫١٤)'; const r = visOpts(v, [Math.round(314 * rr * h), Math.round(628 * rr * h), Math.round(314 * rr * rr), Math.round(314 * rr * rr * h * 2)], (x) => dec(x) + ' سم٣'); opts = r.opts; ans = r.ans; }
    else { const l = rnd(3, 12); const w = rnd(2, 8); const h = rnd(2, 8); const v = l * w * h; g = { type: 'solid', shape: 'box', l, w, h }; q = 'ما حجم المنشور الرباعي في الصورة؟'; const r = visOpts(v, [2 * (l * w + l * h + w * h), l * w + h, l + w + h, l * w, v + l], (x) => ARD(x) + ' سم٣'); opts = r.opts; ans = r.ans; }
  } else if (kind === 'mstat') {
    if (/الساق/.test(title) || Math.random() < 0.5) {
      const n = rp([9, 11, 13]); const vals = Array.from({ length: n }, () => rnd(11, 58)).sort((x, y) => x - y); const rows = []; vals.forEach((v) => { const st = Math.floor(v / 10); let r = rows.find((z) => z.s === st); if (!r) { r = { s: st, l: [] }; rows.push(r); } r.l.push(v % 10); });
      g = { type: 'stem', rows }; const med = vals[(n - 1) / 2]; const rng = vals[n - 1] - vals[0]; const askMed = Math.random() < 0.5; q = askMed ? 'ما وسيط البيانات الممثلة بالساق والورقة؟' : 'ما مدى البيانات الممثلة بالساق والورقة؟'; const v = askMed ? med : rng;
      const r = visOpts(v, askMed ? [vals[0], vals[n - 1], vals[(n - 1) / 2 + 1], vals[(n - 1) / 2 - 1], Math.round(vals.reduce((x, y) => x + y, 0) / n)] : [vals[n - 1], rng + 10, rng - 10, rng + 1, med], ARD); opts = r.opts; ans = r.ans;
    } else {
      const mn = rnd(1, 4) * 5; const q1 = mn + rnd(1, 3) * 5; const med = q1 + rnd(1, 3) * 5; const q3 = med + rnd(1, 3) * 5; const mxv = q3 + rnd(1, 3) * 5; g = { type: 'box', min: mn, q1, med, q3, max: mxv, axis: Math.ceil((mxv + 5) / 10) * 10 };
      const t = rp(['med', 'rng', 'iqr']); q = { med: 'ما وسيط البيانات الممثلة بالتمثيل بالصندوق وطرفيه؟', rng: 'ما مدى البيانات الممثلة بالتمثيل بالصندوق وطرفيه؟', iqr: 'ما المدى الربيعي للبيانات الممثلة بالتمثيل بالصندوق وطرفيه؟' }[t]; const v = { med, rng: mxv - mn, iqr: q3 - q1 }[t];
      const r = visOpts(v, [mn, q1, q3, mxv, mxv - mn, q3 - q1, med, v + 5, v - 5], ARD); opts = r.opts; ans = r.ans;
    }
  } else if (kind === 'mslope') {
    let m; let b; let x1; let dx; let x2; for (let t = 0; t < 40; t++) { m = rp([-2, -1, 1, 2]); b = rp([-1, 0, 1]); x1 = rnd(-3, -1); dx = rp([2, 3]); x2 = x1 + dx; if (!mMax5() || (Math.abs(m * x1 + b) <= 5 && Math.abs(m * x2 + b) <= 5)) break; } const P = [[x1, m * x1 + b], [x2, m * x2 + b]];
    g = { type: 'plane', range: mMax5() ? [-5, 5, -5, 5] : [-7, 7, -7, 7], items: [{ k: 'line', m, b }, { k: 'pts', p: P, lab: true }] }; q = 'ما ميل المستقيم الممثل في الرسم؟'; const r = visOpts(m, [-m, m + 1, m - 1, 2 * m, -2 * m, m + 2], sg, true); opts = r.opts; ans = r.ans;
  } else if (kind === 'msys') {
    let m1 = rp([1, 2, -1, -2]); let m2 = rp([1, 2, -1, -2, 0.5]); while (m2 === m1) m2 = rp([1, 2, -1, -2, 0.5]); let x0 = rnd(-3, 3); let y0 = rnd(-3, 3); while (x0 === y0 || !x0 || !y0) { x0 = rnd(-3, 3); y0 = rnd(-3, 3); }
    if (m2 === 0.5) { if (x0 % 2) x0 += x0 < 3 ? 1 : -1; if (!x0 || x0 === y0) { x0 = 2; y0 = -1; } }
    g = { type: 'plane', range: mMax5() ? [-5, 5, -5, 5] : [-7, 7, -7, 7], items: [{ k: 'line', m: m1, b: y0 - m1 * x0 }, { k: 'line', m: m2, b: y0 - m2 * x0 }] }; q = 'ما حل نظام المعادلتين الممثل بالمستقيمين في الرسم؟ (س ، ص)'; const set = [pair(x0, y0)]; [pair(y0, x0), pair(-x0, y0), pair(x0, -y0), pair(-x0, -y0), pair(x0 + 1, y0)].forEach((z) => { if (set.length < 4 && !set.includes(z)) set.push(z); }); const o = shuffle(set); opts = o; ans = o.indexOf(pair(x0, y0));
  } else if (kind === 'mpar') {
    let r1 = rnd(-3, 3); let r2 = rnd(-3, 3); while (r1 === r2 || r1 + r2 === 0 || (mMax5() && Math.abs(r1 - r2) > 4)) { r1 = rnd(-3, 3); r2 = rnd(-3, 3); } const lo = Math.min(r1, r2); const hi = Math.max(r1, r2); g = { type: 'plane', range: mMax5() ? [-5, 5, -5, 5] : [-6, 6, -9, 5], items: [{ k: 'parab', a: 1, b: -(r1 + r2), c: r1 * r2 }] };
    q = 'ما حلا المعادلة التربيعية الممثلة بالمنحنى في الرسم (نقطتا تقاطعه مع محور س)؟'; const f = (a, b) => `${sg(a)} ، ${sg(b)}`; const set = [f(lo, hi)]; [f(-hi, -lo), f(-lo, hi), f(lo, -hi), f(lo + 1, hi + 1)].forEach((z) => { if (set.length < 4 && !set.includes(z)) set.push(z); }); const o = shuffle(set); opts = o; ans = o.indexOf(f(lo, hi));
  } else { // mpt
    let x = rnd(-4, 4); let y = rnd(-4, 4); while (!x || !y || x === y) { x = rnd(-4, 4); y = rnd(-4, 4); } g = { type: 'plane', range: [-5, 5, -5, 5], items: [{ k: 'pts', p: [[x, y]] }] }; q = 'ما إحداثيا النقطة المرسومة في المستوى الإحداثي؟'; const set = [pair(x, y)]; [pair(y, x), pair(-x, y), pair(x, -y), pair(-x, -y)].forEach((z) => { if (set.length < 4 && !set.includes(z)) set.push(z); }); const o = shuffle(set); opts = o; ans = o.indexOf(pair(x, y));
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
// رسوم الثالث الابتدائي: مصفوفات ومجموعات متساوية · قطع القيمة المنزلية · خط أعداد للتقريب · نموذج شريطي
function q3VisItem(spec) {
  const kind = spec.vis; const rp = (a) => a[Math.floor(Math.random() * a.length)]; const title = spec.lesson || ''; let q; let opts; let ans; let g;
  const fd = (t) => { const m = t.match(/في ([٠-٩]+)/); return m ? +m[1].replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)) : 0; };
  if (kind === 'qarr') {
    const c = fd(title) >= 2 && fd(title) <= 9 ? fd(title) : rnd(2, 9); const r = rnd(2, 6); const P = r * c; g = { type: 'parr', r, c };
    if (Math.random() < 0.5) { q = 'كم نقطة في المصفوفة الممثلة بالصورة؟'; const o = visOpts(P, [r + c, P + c, P - c, P + r, P - 1, P + 2], ARD); opts = o.opts; ans = o.ans; }
    else { q = 'أيُّ جملة ضرب تمثل المصفوفة في الصورة؟'; const t = [`${ARD(r)} × ${ARD(c)} = ${ARD(P)}`, `${ARD(r)} + ${ARD(c)} = ${ARD(r + c)}`, `${ARD(r)} × ${ARD(c)} = ${ARD(P + c)}`, `${ARD(r + 1)} × ${ARD(c)} = ${ARD((r + 1) * c)}`]; const o = shuffle(t); opts = o; ans = o.indexOf(t[0]); }
  } else if (kind === 'qgrp') {
    const icons = Object.keys(OBJ_ICON); const ic = rp(icons); const gs = rnd(2, 5); const n = rnd(2, 5); g = { type: 'objs', icon: ic, groups: Array.from({ length: gs }, () => ({ n })), per: 2, sz: 20 };
    q = `في الصورة ${ARD(gs)} مجموعات متساوية، في كل مجموعة ${ARD(n)} ${OBJ_NAME[ic]}${n > 2 ? '' : ''}. كم ${OBJ_NAME[ic]} في الصورة كلها؟`; const o = visOpts(gs * n, [gs + n, gs * n + n, gs * n - n, gs * (n + 1), gs * n + 2], ARD); opts = o.opts; ans = o.ans;
  } else if (kind === 'qpv') {
    const th = rnd(1, 5); const h = rnd(0, 9); const t = rnd(0, 9); const o2 = rnd(0, 9); const n = th * 1000 + h * 100 + t * 10 + o2; g = { type: 'pv', th, h, t, o: o2 };
    q = 'ما العدد الذي تمثله القطع في الصورة؟ (انظر قيمة كل قطعة أسفل الصورة)'; const o = visOpts(n, [th * 1000 + o2 * 100 + t * 10 + h, n + 100, n - 100, n + 10, n - 10, n + 1000, h * 1000 + th * 100 + t * 10 + o2], ARD); opts = o.opts; ans = o.ans;
  } else if (kind === 'qrnd') {
    const hund = /مئة|ألف/.test(title) && Math.random() < 0.5; let n;
    if (hund) { n = rnd(2, 9) * 100 + rnd(1, 9) * 10 + rnd(0, 9); while (n % 100 === 50) n += 1; const b = Math.floor(n / 100) * 100; g = { type: 'rline', ticks: [b - 100, b, b + 100, b + 200].filter((v) => v >= 0), n }; if (g.ticks[0] > b) g.ticks.unshift(b); const v = Math.round(n / 100) * 100; q = 'إلى أقرب مئة، يُقرَّب العدد الذي يشير إليه السهم إلى:'; const o = visOpts(v, [v + 100, v - 100, b, b + 100, v + 10], ARD); opts = o.opts; ans = o.ans; }
    else { n = rnd(12, 98) * 10 + rnd(1, 9); while (n % 10 === 5) n += 1; const b = Math.floor(n / 10) * 10; g = { type: 'rline', ticks: [b - 20, b - 10, b, b + 10, b + 20, b + 30], n }; const v = Math.round(n / 10) * 10; q = 'إلى أقرب عشرة، يُقرَّب العدد الذي يشير إليه السهم إلى:'; const o = visOpts(v, [v + 10, v - 10, b, b + 10, v + 100], ARD); opts = o.opts; ans = o.ans; }
  } else { // qbar
    const a = rnd(12, 480); const b = rnd(12, 480); const t = a + b; const unk = rp(['t', 't', 'b', 'a']); g = { type: 'bmodel', a, b, t, unk }; const v = { t, a, b }[unk];
    q = unk === 't' ? 'ما العدد المجهول (؟) في النموذج الشريطي (الكل = الجزء + الجزء)؟' : 'ما العدد المجهول (؟) في النموذج الشريطي (الجزء = الكل − الجزء الآخر)؟'; const o = visOpts(v, [unk === 't' ? Math.abs(a - b) : a + b, v + 10, v - 10, v + 100, v - 100, a + b + 10], ARD); opts = o.opts; ans = o.ans;
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
// فقرة اختيار برسم تولّدها الأداة بنفسها: عدّ · مقارنة · جمع بالصور · قيمة منزلية
function primVisItem(spec) {
  if (/^g[a-z]/.test(spec.vis)) return geoVisItem(spec);
  if (/^m[a-z]/.test(spec.vis)) return mVisItem(spec);
  if (/^q[a-z]/.test(spec.vis)) return q3VisItem(spec);
  const kind = spec.vis; const icons = Object.keys(OBJ_ICON); const rp = (a) => a[Math.floor(Math.random() * a.length)]; const ic = rp(icons); const T4 = (c, w) => { const out = new Set([c]); let g = 0; while (out.size < 4 && g++ < 60) { const v = c + rp([-2, -1, 1, 2, 3, -3]); if (v >= 0 && v <= w) out.add(v); } let k = 0; while (out.size < 4) out.add(c + 4 + k++); return shuffle([...out]); };
  const title = spec.chTitle || ''; let q; let opts; let ans; let g;
  if (kind === 'count') {
    const [lo, hi] = /٢٠/.test(title) ? [11, 20] : /١٠/.test(title) ? [4, 10] : /٥/.test(title) ? [1, 5] : [1, 10]; const n = rnd(lo, hi);
    g = { type: 'objs', icon: ic, groups: [{ n }], per: 5, sz: n > 10 ? 28 : 36 }; q = `كم ${OBJ_NAME[ic]} في الصورة؟`; const o = T4(n, hi + 3); opts = o.map((v) => ARD(v)); ans = o.indexOf(n);
  } else if (kind === 'compare') {
    const a = rnd(1, 10); let b = Math.random() < 0.2 ? a : rnd(1, 10); const more = Math.random() < 0.5;
    g = { type: 'objs', icon: ic, groups: [{ n: a }, { n: b }], per: 5, sz: 26, labels: ['المجموعة ( أ )', 'المجموعة ( ب )'] };
    q = more ? 'أيُّ المجموعتين فيها عدد أكبر؟' : 'أيُّ المجموعتين فيها عدد أقل؟';
    const right = a === b ? 2 : (more ? (a > b ? 0 : 1) : (a < b ? 0 : 1)); const right2 = a === b ? 2 : right;
    opts = ['المجموعة ( أ )', 'المجموعة ( ب )', 'المجموعتان متساويتان', 'لا شيء مما سبق']; ans = right2;
  } else if (kind === 'addpic') {
    const a = rnd(1, 8); const b = rnd(1, Math.min(8, 12 - a)); g = { type: 'objs', icon: ic, groups: [{ n: a }, { n: b }], op: '+', per: 5, sz: 28 };
    q = `كم ${OBJ_NAME[ic]} يوجد في المجموعتين معاً؟`; const o = T4(a + b, 14); opts = o.map((v) => ARD(v)); ans = o.indexOf(a + b);
  } else if (kind === 'shape') {
    const NM = { circle: 'دائرة', square: 'مربع', triangle: 'مثلث', rect: 'مستطيل' }; const ks = Object.keys(NM); const k = rp(ks); g = { type: 'shape', shape: k };
    q = 'ما اسم الشكل في الصورة؟'; const o = shuffle(ks); opts = o.map((x) => NM[x]); ans = o.indexOf(k);
  } else if (kind === 'tframe') {
    const big = /٢٠/.test(title); const n = big ? rnd(11, 20) : rnd(1, 10); g = { type: 'tframe', frames: big ? [10, n - 10] : [n] };
    const empty = !big && Math.random() < 0.4; const v = empty ? 10 - n : n;
    q = big ? 'كم عدد النقاط الحمراء في الإطارين معاً؟' : empty ? 'كم خانة فارغة في إطار العشرة؟' : 'كم عدد النقاط الحمراء في إطار العشرة؟';
    const o = T4(v, big ? 23 : 12); if (empty && !o.includes(v)) o[0] = v; opts = o.map((x) => ARD(x)); ans = o.indexOf(v);
  } else if (kind === 'nline') {
    const mx = /٢٠/.test(title) ? 20 : 10; const mode = Math.random() < 0.5 ? 'point' : 'next'; const n = mode === 'next' ? rnd(1, mx - 1) : rnd(1, mx);
    g = { type: 'pnl', max: mx, n, mode }; const v = mode === 'next' ? n + 1 : n;
    q = mode === 'next' ? 'ما العدد الذي يأتي بعد العدد الذي يشير إليه السهم الأحمر مباشرة؟' : 'ما العدد الذي يشير إليه السهم الأحمر على خط الأعداد؟';
    const o = T4(v, mx + 2); opts = o.map((x) => ARD(x)); ans = o.indexOf(v);
  } else { // tens
    const t = rnd(1, 9); const u = rnd(0, 9); const n = t * 10 + u; g = { type: 'blocks', tens: t, ones: u };
    q = 'ما العدد الذي تمثله القطع في الصورة؟ (العمود = ١٠ ، المربع = ١)'; const sw = u * 10 + t; const set = new Set([n]); [sw, n + 10, n - 10, n + 1, n - 1, n + 2].forEach((v) => { if (set.size < 4 && v > 0 && v < 100) set.add(v); }); const o = shuffle([...set]); opts = o.map((v) => ARD(v)); ans = o.indexOf(n);
  }
  return { ...spec, kind: 'mcq', q, options: opts, ans, g, og: null, verify: '', gok: true, warn: false, why: '', fixed: false, vis: kind, nocorrect: false };
}
function primFillCalc(list, p) { const used = new Set(); return list.map((it) => (it.kind === 'calc' ? primCalc(it, p, used) : it)); }
// المسألة اللفظية: الأداة تتحقق من (العدد الأول ○ العدد الثاني = الناتج)
function primWordFix(it) {
  if (it.kind !== 'word') return it;
  const a = +it.a; const b = +it.b; const ok = Number.isFinite(a) && Number.isFinite(b) && (it.op === '+' || it.op === '-');
  if (!ok) return { ...it, warn: true, why: 'راجِع المسألة: لم تُحدَّد العملية والأعداد' };
  const r = it.op === '+' ? a + b : a - b;
  if (r < 0) return { ...it, warn: true, why: 'راجِع المسألة: ناتج الطرح سالب' };
  return { ...it, answer: r, gok: true, fixed: +it.answer !== r };
}

// ----- الورقة: قالب الصفوف الأولية -----
function mathBodyP(ka) {
  const m = EXAM.meta; let h = mathHeaderHTML(m, ka);
  const E = EXAM.essay; const fill = E.filter((x) => x.kind === 'fill'); const add = E.filter((x) => x.kind === 'calc' && x.op === '+'); const sub = E.filter((x) => x.kind === 'calc' && x.op === '-'); const word = E.filter((x) => x.kind === 'word');
  const sum = (l) => l.reduce((a, x) => a + x.mk, 0); let qn = 0; const QN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
  const head = (t, mk) => `<div class="pqh"><span><b>السؤال ${QN[qn++]}:</b> ${t}</span><span class="pmk"><span>${ARD(mk)}</span><span></span></span></div>`;
  if (EXAM.mcq.length) {
    h += head('اقرأ كلَّ سؤال بعناية، ثمَّ ضع دائرة حول الإجابة الصحيحة :', sum(EXAM.mcq));
    EXAM.mcq.forEach((q, i) => {
      h += `<div class="pq"><div class="pst">${ARD(i + 1)} – ${mHTML(q.q)}${q.g ? `<div class="pgr">${gSVG(q.g, { w: gW(q.g) })}</div>` : ''}</div><div class="pops">${q.options.map((o, j) => `<div class="pop${ka && q.ans === j ? ' ok' : ''}">${q.og ? gSVG(q.og[j], { w: gWo(q.og[j]) }) : mHTML(o)}</div>`).join('')}</div></div>`;
    });
  }
  if (EXAM.tf.length) {
    h += head('ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة :', sum(EXAM.tf));
    h += `<table class="ptf">${EXAM.tf.map((t, i) => `<tr><td>${ARD(i + 1)} – ${mHTML(t.s)}${ka && !t.ans && t.fix ? ` <span class="mka">( الصواب: ${mHTML(t.fix)} )</span>` : ''}</td><td class="a${ka ? ' mka' : ''}">( ${ka ? (t.ans ? '✓' : '✗') : '&nbsp;&nbsp;&nbsp;'} )</td></tr>`).join('')}</table>`;
  }
  if (fill.length) {
    h += head('أجب عن الأسئلة التالية :', sum(fill));
    h += fill.map((f) => `<div class="pfl">■ ${mHTML(f.q).replace(/\.{3,}|…+|_{3,}/g, '<span class="pdots">..........</span>')}${ka ? ` <span class="mka">← ${mHTML(f.answer)}</span>` : ''}</div>`).join('');
  }
  const vert = (l, sign) => `<div class="pvs">${l.map((c) => { const w = Math.max(String(c.a).length, String(c.b).length, String(c.answer).length); const col = (n) => ARD(String(n).padStart(w, ' ')).split('').map((d) => `<span>${d === ' ' ? '&nbsp;' : d}</span>`).join('');
    return `<div class="pcv"><div class="r">${col(c.a)}<i></i></div><div class="r">${col(c.b)}<i>${sign}</i></div><div class="ln"></div><div class="r ans">${ka ? `<b class="mka">${col(c.answer)}</b>` : '&nbsp;'}<i></i></div></div>`; }).join('')}</div>`;
  if (add.length) h += head('أوجد ناتج الجمع فيما يلي :', sum(add)) + vert(add, '+');
  if (sub.length) h += head('أوجد ناتج الطرح :', sum(sub)) + vert(sub, '−');
  word.forEach((w) => {
    h += head(mHTML(w.q), w.mk);
    h += `<div class="pwd">${ka ? `<span class="mka">${ARD(w.a)} ${w.op === '+' ? '+' : '−'} ${ARD(w.b)} = ${ARD(w.answer)}</span>` : '<span class="pdots">..........</span> ◯ <span class="pdots">..........</span> = <span class="pdots">..........</span>'} ${esc(w.unit || '')}</div>`;
  });
  h += `<div class="pend"><span>معلم المادة<br>${m.teacher && hasAr(m.teacher) ? esc(m.teacher) : '..................'}</span><b>انتهت الأسئلة يا أبطال</b><span></span></div>`;
  if (ka) h += mathReference();
  return h;
}
const PRIM_CSS = `
.msheet.prim{border:0}
.mframe.dbl{border:3px double #000}
.msheet .pqh{display:flex;justify-content:space-between;align-items:center;margin:12px 0 8px;break-after:avoid;page-break-after:avoid}
.msheet .pqh>span:first-child b{background:#e6e6e6;padding:0 4px}
.msheet .pmk{display:inline-flex;flex-direction:column;border:1.3px solid #000;border-radius:8px;min-width:58px;text-align:center;font-weight:700;flex-shrink:0}
.msheet .pmk span:first-child{border-bottom:1.3px solid #000;padding:0 6px}.msheet .pmk span:last-child{height:20px}
.msheet .pq{break-inside:avoid;page-break-inside:avoid;margin-bottom:8px}
.msheet .pst{font-weight:700;margin-bottom:5px}
.msheet .pgr{text-align:center;margin:4px 0}
.msheet .pops{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.msheet .pop{border:1.3px solid #000;border-radius:12px;text-align:center;padding:5px 4px;min-height:34px;display:flex;align-items:center;justify-content:center}
.msheet .pop.ok{border:2.5px solid #c00000;color:#c00000;font-weight:700}
.msheet table.ptf{width:92%;margin:0 auto}.msheet table.ptf tr{break-inside:avoid}.msheet table.ptf td{height:32px}.msheet table.ptf td.a{width:80px;text-align:center;font-weight:700}
.msheet .pfl{margin:8px 6px 12px;line-height:2}
.msheet .pdots{letter-spacing:1px;color:#333}
.msheet .pvs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:4px 8px 10px;break-inside:avoid;page-break-inside:avoid}
.msheet .pcv{border:1.3px solid #000;padding:10px 6px 8px;direction:ltr;font-size:17pt;font-weight:700;display:flex;flex-direction:column;align-items:center;min-height:120px}
.msheet .pcv .r{display:flex;gap:0;align-items:center;height:30px}.msheet .pcv .r span{width:22px;text-align:center}.msheet .pcv .r i{width:22px;font-style:normal;text-align:center}
.msheet .pcv .ln{width:78%;border-top:2px solid #000;margin:2px 0}
.msheet .pwd{margin:6px 30px 10px;font-size:14pt;line-height:2.2}
.msheet .pend{display:flex;justify-content:space-between;align-items:center;margin-top:18px;border-top:2px solid #000;padding-top:10px}
.msheet .pend b{border:1.5px solid #000;padding:6px 16px;font-size:14pt}
.msheet .pend span{width:120px;text-align:center}
`;
// ----- Word: قالب الصفوف الأولية (يُستدعى من mathDocx بعد الرأس) -----
function mathDocxPrim(D, ka, k, h) {
  const { T, runs, P, Cc, Tb, R, gap, CEN, W, NONE } = h;
  const E = EXAM.essay; const fill = E.filter((x) => x.kind === 'fill'); const add = E.filter((x) => x.kind === 'calc' && x.op === '+'); const sub = E.filter((x) => x.kind === 'calc' && x.op === '-'); const word = E.filter((x) => x.kind === 'word');
  const sum = (l) => l.reduce((a, x) => a + x.mk, 0); let qn = 0; const QN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع'];
  const head = (t, mk) => { k.push(gap(200)); k.push(Tb([9400, 1300], [R([Cc(P([T(`السؤال ${QN[qn++]}: `, { b: true }), ...(Array.isArray(t) ? t : [T(t, { b: true })])], { after: 0, keep: true }), { borders: NONE }), Cc([P([T(ARD(mk), { b: true })], { align: CEN, after: 0 }), P('', { after: 0 })])])])); k.push(gap(80)); };
  const ow = Math.floor(W / 4); const red = { style: D.BorderStyle.SINGLE, size: 18, color: 'C00000' };
  const gImg = (g, w0) => { const im = GPNG.get(gSVG(g, { w: w0 })); return im ? new D.ImageRun({ data: im.data, transformation: { width: Math.round(im.w * 0.9), height: Math.round(im.h * 0.9) } }) : T(''); };
  if (EXAM.mcq.length) {
    head('اقرأ كلَّ سؤال بعناية، ثمَّ ضع دائرة حول الإجابة الصحيحة :', sum(EXAM.mcq));
    EXAM.mcq.forEach((q, i) => {
      k.push(P([T(`${ARD(i + 1)} – `, { b: true }), ...runs(q.q, { b: true })], { after: 60, before: 80, keep: true }));
      if (q.g) k.push(new D.Paragraph({ alignment: CEN, keepNext: true, children: [gImg(q.g, gW(q.g))] }));
      k.push(Tb([ow, ow, ow, ow], [R(q.options.map((o, j) => { const ok = ka && q.ans === j; return Cc(q.og ? [new D.Paragraph({ alignment: CEN, children: [gImg(q.og[j], gWo(q.og[j]))] })] : [P(runs(o, { red: ok, b: ok }), { align: CEN, after: 0 })], { borders: ok ? { top: red, bottom: red, left: red, right: red } : undefined }); }), { h: 460 })]));
    });
  }
  if (EXAM.tf.length) {
    head('ضع علامة ( ✓ ) أمام العبارة الصحيحة وعلامة ( ✗ ) أمام العبارة الخاطئة :', sum(EXAM.tf));
    k.push(Tb([8900, 1300], EXAM.tf.map((t, i) => R([Cc(P([T(`${ARD(i + 1)} – `), ...runs(t.s), ...(ka && !t.ans && t.fix ? [T('  ( الصواب: ', { red: true, size: 20 }), ...runs(t.fix, { red: true, size: 20 }), T(' )', { red: true, size: 20 })] : [])], { after: 0 })), Cc(P([T(ka ? `( ${t.ans ? '✓' : '✗'} )` : '(       )', { b: true, red: ka })], { align: CEN, after: 0 }))], { h: 480 }))));
  }
  if (fill.length) {
    head('أجب عن الأسئلة التالية :', sum(fill));
    fill.forEach((f) => k.push(P([T('■ '), ...runs(String(f.q).replace(/\.{3,}|…+|_{3,}/g, '..........')), ...(ka ? [T('  ← ', { red: true }), ...runs(f.answer, { red: true, b: true })] : [])], { after: 140, before: 60 })));
  }
  const vert = (l, sign) => {
    const box = (c) => { const L2 = (t, o = {}) => new D.Paragraph({ alignment: D.AlignmentType.RIGHT, spacing: { after: 0 }, children: [new D.TextRun({ text: t, font: 'Arial', size: 34, bold: true, color: o.red ? 'C00000' : undefined })], border: o.border, indent: { right: 300 } });
      return Cc([L2(ARD(c.a)), L2(`${sign}  ${ARD(c.b)}`, { border: { bottom: { style: D.BorderStyle.SINGLE, size: 12, color: '000000', space: 2 } } }), L2(ka ? ARD(c.answer) : ' ', { red: true })], { w: ow }); };
    k.push(Tb(l.map(() => ow), [R(l.map(box), { h: 1500 })]));
  };
  if (add.length) { head('أوجد ناتج الجمع فيما يلي :', sum(add)); vert(add, '+'); }
  if (sub.length) { head('أوجد ناتج الطرح :', sum(sub)); vert(sub, '−'); }
  word.forEach((w) => {
    head(runs(w.q, { b: true }), w.mk);
    k.push(P(ka ? [T(`${ARD(w.a)} ${w.op === '+' ? '+' : '−'} ${ARD(w.b)} = ${ARD(w.answer)} ${w.unit || ''}`, { red: true, b: true, size: 28 })] : [T(`..........  ◯  ..........  =  ..........  ${w.unit || ''}`, { size: 28 })], { indent: { right: 600 }, after: 120 }));
  });
  k.push(gap(240));
  k.push(new D.Table({ visuallyRightToLeft: true, layout: D.TableLayoutType.FIXED, width: { size: 10700, type: D.WidthType.DXA }, columnWidths: [3000, 4700, 3000],
    float: { horizontalAnchor: 'margin', verticalAnchor: 'margin', relativeHorizontalPosition: 'center', relativeVerticalPosition: 'bottom', overlap: 'never' }, rows: [R([Cc([P([T('معلم المادة', { b: true })], { align: CEN, after: 0 }), P(EXAM.meta.teacher && hasAr(EXAM.meta.teacher) ? EXAM.meta.teacher : '..................', { align: CEN, after: 0 })], { borders: NONE }), Cc(P([T('انتهت الأسئلة يا أبطال', { b: true, size: 28 })], { align: CEN, after: 0 })), Cc(P('', { after: 0 }), { borders: NONE })])] }));
  k.push(P('', { after: 0 })); // فقرة مرساة للجدول العائم في الصفحة نفسها
  return k;
}

// ورقة الرياضيات: نفس القالب في المعاينة والطباعة
const MATH_SHEET_CSS = `
.mh.pn td{padding:6px 8px}.mh.pn td.pgc{text-align:center;border:1.5px solid #000}
.mframe{position:fixed;top:0;left:0;right:0;bottom:0;border:1.6px solid #000;pointer-events:none}
.msheet{direction:rtl;text-align:right;color:#000;background:#fff;font-family:'Traditional Arabic','Simplified Arabic',Arial,Tahoma,sans-serif;font-size:12.5pt;line-height:1.55;border:0;padding:8px 10px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.msheet *{box-sizing:border-box}
.msheet table{border-collapse:collapse;width:100%}
.msheet td,.msheet th{border:1.2px solid #000;padding:3px 6px;vertical-align:middle}
.msheet .c{text-align:center}
.msheet table.mh td{font-weight:700;font-size:11.5pt;line-height:1.7}
.msheet table.mg{margin-top:-1.2px}.msheet table.mg td{width:12.5%;height:30px}
.msheet table.mn{margin-top:8px}.msheet table.mn td{height:30px}
.msheet .mkey{text-align:center;font-weight:700;font-size:15pt;color:#c00000;border:2px solid #c00000;border-radius:8px;padding:2px;margin-bottom:6px}
.msheet .mqh{display:flex;justify-content:space-between;align-items:center;margin:12px 0 6px;font-weight:700;break-after:avoid;page-break-after:avoid}
.msheet .mmk{border:1.3px solid #000;display:flex;font-weight:700;flex-shrink:0}.msheet .mmk span{padding:2px 10px}.msheet .mmk span:first-child{border-left:1.3px solid #000;min-width:56px}
.msheet table.mq{margin-bottom:-1.2px;break-inside:avoid;page-break-inside:avoid}
.msheet table.mq td.st{font-weight:700;padding:5px 8px}.msheet table.mq td.st .qpic{float:left;height:78px;width:78px;object-fit:contain;margin:0 8px 0 0}
.msheet .sdg{text-align:center;margin:4px 0}.msheet .sdg svg,.msheet .sdg img.bwsvg{width:100%;max-width:150mm;height:auto}
.msheet table.dlb{width:100%;margin:4px 0 8px}.msheet table.dlb td{border:0;width:50%;padding:6px 8px;font-size:13pt;font-weight:700}.msheet table.dlb .dl{display:inline-block;width:70%;border-bottom:1.2px dotted #000;height:18px}
.msheet table.mq td.o{width:25%;padding:4px 8px}.msheet table.mq td.o b{margin-left:5px}
.msheet table.mq td.ok{background:#fde2e2;color:#c00000;font-weight:700}
.msheet table.mq td.gc{width:25%;text-align:center;padding:4px}
.msheet .og{text-align:center;margin-top:3px}
.msheet svg.mg,.mgp svg.mg{max-width:100%;height:auto}
.mgp{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;margin:6px 0}.mgp>div{background:#fff;border:1px solid var(--line);border-radius:8px;padding:4px;text-align:center;font-size:12px}
.msheet table.mtf tr{break-inside:avoid;page-break-inside:avoid}.msheet table.mtf td{height:34px}
.msheet table.mtf td.n{width:38px;text-align:center;font-weight:700}.msheet table.mtf td.a{width:60px;text-align:center;font-size:15pt;font-weight:700}
.msheet .mes{border-top:1.2px solid #000;padding:8px 4px 6px;break-inside:avoid;page-break-inside:avoid}
.msheet .mes:first-of-type{border-top:0}
.msheet .mes .t{font-weight:700}.msheet .mes .t small{font-weight:400;font-size:10pt}
.msheet .mes .ex{font-size:14pt;margin:8px 30px;line-height:1.8}
.msheet .mes .sp{height:118px}.msheet .mes .sp.s{height:64px}
.msheet .c23w .mh td{padding:2px 6px;font-size:10pt;line-height:1.35}.msheet .c23w .mh img{height:42px!important}
.msheet .c23w table.mg tr:nth-child(2){display:none}.msheet .c23w table.mn td{height:24px}
.msheet .c23w .mqh{margin:8px 0 4px}.msheet .c23w table.mq td.st{padding:3px 8px;font-size:12pt}.msheet .c23w table.mq td.o{padding:3px 8px;font-size:12pt}
.msheet .c23w.c2 table.mq td.st,.msheet .c23w.c2 table.mq td.o{padding:1px 8px;font-size:11pt}.msheet .c23w.c2 .mqh{margin:5px 0 3px}.msheet .c23w.c2 table.mtf td{height:26px}
.msheet .mgrid{display:grid;grid-template-columns:1fr 1fr;border:1.3px solid #000;margin-top:6px}
.msheet .mgrid .mes{border:0;border-left:1.3px solid #000;border-bottom:1.3px solid #000;padding:8px 10px;min-height:150px}
.msheet .mgrid .mes:nth-child(2n){border-left:0}.msheet .mgrid .mes:nth-last-child(-n+2){border-bottom:0}
.msheet .mes.c2{border:0;padding:6px 4px 4px}
.msheet .mes.c2 .nb2{display:inline-block;background:#dfe9f7;border:1.3px solid #2f5d9e;border-radius:6px;min-width:22px;text-align:center;font-weight:800;margin-left:4px}
.msheet .dl{background:#eee;border-radius:12px;padding:8px 14px;margin:6px 28px 4px}.msheet .dl i{display:block;border-bottom:1.5px dotted #333;height:26px}
.msheet .pgb{height:0}
.msheet .sacw{font-size:11.5pt;line-height:1.4}.msheet .sacw .mqh{margin:8px 0 4px}.msheet .sacw .ahd{margin:3px 0}
.msheet .sacw table.mq{border-collapse:collapse;width:100%;margin-bottom:-1px}
.msheet .sacw table.mq td{border:1px solid #000}
.msheet .sacw table.mq td.st{background:#e7e6e6;padding:2px 7px}.msheet .sacw table.mq td.o{padding:2px 7px}
.msheet .sacw table.mq td.st .qpic{height:58px;width:58px}
.msheet .sacw table.sact{border-collapse:collapse;width:100%}.msheet .sacw table.sact th{background:#e7e6e6;border:1px solid #000;padding:1px 6px}
.msheet .sacw table.sact td{border:1px solid #000;padding:1px 7px}.msheet .sacw table.sact td.n{width:42px;text-align:center;font-weight:700}
.msheet .sacw table.sact td.a,.msheet .sacw table.sact th.a{width:78px;text-align:center}
.msheet .sacw table.mtf.sact td{height:27px;font-size:11.5pt}.msheet .sacw table.mmt.sact td{height:31px}
.msheet .sacw .ado{margin:5px 0 6px}.msheet .sacw .aln{height:28px}
.msheet .mka{color:#c00000;font-weight:700}.msheet .mes .st{margin:4px 18px;line-height:1.9}
.msheet .mend{text-align:center;font-weight:700;margin:16px 0 4px}
.mend.cmp,.pend.cmp,.endsig.cmp{font-size:.82em;margin-top:2px;margin-bottom:0;padding-top:0;padding-bottom:0}.mend.cmp br{display:none}
.msheet sup.xn,.mpv sup.xn{direction:ltr;unicode-bidi:isolate}
.msheet .ng{display:inline-flex;flex-direction:row;direction:ltr;unicode-bidi:isolate;align-items:baseline}.msheet .ng .sg{font-style:normal}.msheet .ng .nb{direction:ltr;unicode-bidi:isolate}
.msheet .fr,.mpv .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.05;font-size:.92em;margin:0 2px}
.msheet .fr span:first-child,.mpv .fr span:first-child{border-bottom:1.3px solid currentColor;padding:0 3px}
.mpv .ng{display:inline-flex;flex-direction:row;direction:ltr;unicode-bidi:isolate;align-items:baseline}.mpv .ng .sg{font-style:normal}.mpv .ng .nb{direction:ltr;unicode-bidi:isolate}
.msheet .mqx,.mpv .mqx{unicode-bidi:isolate;direction:rtl}
.mixn{display:inline-flex;align-items:center;gap:3px;direction:ltr;unicode-bidi:isolate;white-space:nowrap}
.mixn .mw{font-weight:inherit}
.msheet .ngf,.mpv .ngf{align-items:center}
.msheet .ngi,.mpv .ngi{font-weight:inherit;display:inline-flex;direction:ltr;unicode-bidi:isolate}.msheet .ngi .sg,.mpv .ngi .sg{font-style:normal}
.msheet .rt .rk,.mpv .rt .rk{font-style:normal;display:inline-block;transform:scaleX(-1);margin-right:-1px;line-height:1.25}
.msheet .rt,.mpv .rt{unicode-bidi:isolate;direction:ltr;display:inline-block;white-space:nowrap}.msheet .rt>span,.mpv .rt>span{display:inline-block;direction:rtl;unicode-bidi:isolate;border-top:1.3px solid currentColor;padding:0 1px 0 2px;margin-right:-1px;line-height:1.25}
.msheet table.mmt td,.msheet table.mmt th{height:32px}.msheet table.mmt th{background:#eef2f7}.msheet table.mmt .n{width:42px;text-align:center;font-weight:700}.msheet table.mmt .a{width:64px;text-align:center;font-weight:700}.msheet table.mmt tr{break-inside:avoid;page-break-inside:avoid}
.msheet sup{font-size:.7em}
.msheet .pw,.mpv .pw{unicode-bidi:isolate;direction:rtl;white-space:nowrap}.msheet .pb,.mpv .pb{unicode-bidi:isolate;direction:ltr}
${PRIM_CSS}
.msheet .mref{break-before:page;page-break-before:always;padding-top:4px}
.msheet .mref h3{text-align:center;font-size:14pt;margin:4px 0 8px}
.msheet .mref p{font-size:10pt;margin:0 0 8px}
.msheet .mref td,.msheet .mref th{font-size:9.5pt;padding:2px 4px;text-align:center}
.msheet .mref th{background:#e9eef6}.msheet .mref td.r{text-align:right}
`;

gate();
