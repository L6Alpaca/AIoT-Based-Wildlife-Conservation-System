README
项目简介
这是一个基于生态智网视听结合 AIOT 技术构建的野生保护动物系统网站（https://www.iot-server123.cn/），旨在通过信息化手段助力野生保护动物的科普与保护工作。
运行环境
PHP8.0+
MySQL8.0+
基本配置
需要将站点主目录设置为 Public 目录，并将所有请求转发至入口文件，以下是不同服务器环境的配置方法：
Nginx
在配置文件中的 server 下增加如下配置：
nginx
复制
if (!-f $request_filename) {
  rewrite ^(.*)$ /index.php$1 last;
  break;
}
Apache
安装完成后，在 Public 目录下设置 .htaccess 文件，内容为：
apache
复制
<IfModule mod_rewrite.c>
  RewriteEngine on
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteRule ^(.*)$ /index.php/$1 [QSA,PT,L]
</IfModule>
IIS
需先安装地址重写模块，下载地址：https://www.iis.net/downloads/microsoft/url-rewrite ，安装完成后，在 Public 目录下设置 web.config 文件，内容如下：
xml
复制
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="index">
          <match url="(.*)" />
          <conditions>
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
          </conditions>
          <action type="Rewrite" url="index.php/{R:1}" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
网站功能概述
网站提供了丰富的动物资讯，涵盖多种珍稀野生保护动物，包括但不限于：
孔雀雉 ：拉丁学名 Polyplectron
扬子鳄 ：拉丁学名 Alligator sinensis （Fauvel,1879）
普氏原羚 ：拉丁学名 Procapra przewalskii
朱鹮 ：拉丁学名 Nipponia nippon
白颈长尾雉 ：拉丁学名 Syrmaticus ellioti
藏羚羊 ：拉丁学名 Pantholops hodgsonii
赤斑羚 ：拉丁学名 Naemorhedus baileyi
遗鸥 ：拉丁学名 Larus relictus
通过图片展示等多种形式，为用户呈现这些动物的基本信息及影像资料，方便用户了解和关注野生保护动物。