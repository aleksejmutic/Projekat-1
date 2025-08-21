<?php
// backend/User.php

class User {
    public $id;
    public $username;
    public $email;
    public $password;

    public function __construct($id = null, $username = '', $email = '', $password = '') {
        $this->id = $id;
        $this->username = $username;
        $this->email = $email;
        $this->password = $password;
    }
}
